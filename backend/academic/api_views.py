from django.contrib.auth import authenticate
from django.db import IntegrityError
from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.authentication import TokenAuthentication
from rest_framework.authtoken.models import Token
from rest_framework.permissions import AllowAny, IsAdminUser
from rest_framework.response import Response
from rest_framework.views import APIView

from .exceptions import TreeError
from .models import AcademicNode
from .serializers import AcademicNodeSerializer, NodeUpdateSerializer, NodeWriteSerializer
from .services import (
    TreePersistenceError,
    create_academic_node,
    delete_academic_node,
    reconstruct_tree,
    root_for_node,
    update_academic_node,
)


def tree_node_data(node):
    return {
        "id": node.id,
        "name": node.name,
        "node_type": node.node_type,
        "metadata": node.metadata,
        "children": [tree_node_data(child) for child in node.children],
    }


def serialize_tree_node(node):
    return {
        "id": node.id,
        "name": node.name,
        "node_type": node.node_type,
        "parent_id": node.parent.id if node.parent else None,
        "metadata": node.metadata,
    }


def tree_response(university_id):
    tree = reconstruct_tree(university_id)
    return tree_node_data(tree.root)


class UniversityListView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        universities = AcademicNode.objects.filter(node_type="university", parent__isnull=True)
        return Response(AcademicNodeSerializer(universities, many=True, context={"request": request}).data)


class UniversityDetailView(APIView):
    permission_classes = [AllowAny]

    def get(self, request, university_id):
        university = get_object_or_404(
            AcademicNode, pk=university_id, node_type="university", parent__isnull=True
        )
        return Response(AcademicNodeSerializer(university, context={"request": request}).data)


class UniversityTreeView(APIView):
    permission_classes = [AllowAny]

    def get(self, request, university_id):
        try:
            return Response(tree_response(university_id))
        except TreePersistenceError as exc:
            return Response({"detail": str(exc)}, status=status.HTTP_404_NOT_FOUND)


class NodeChildrenView(APIView):
    permission_classes = [AllowAny]

    def get(self, request, node_id):
        node = get_object_or_404(AcademicNode, pk=node_id)
        return Response(AcademicNodeSerializer(node.children.all(), many=True, context={"request": request}).data)


class NodePathView(APIView):
    permission_classes = [AllowAny]

    def get(self, request, node_id):
        node = get_object_or_404(AcademicNode, pk=node_id)
        try:
            root = root_for_node(node)
            tree = reconstruct_tree(root.id)
            path = tree.find_path(str(node.id))
        except (TreePersistenceError, TreeError) as exc:
            return Response({"detail": str(exc)}, status=status.HTTP_400_BAD_REQUEST)
        return Response([serialize_tree_node(item) for item in path])


class SearchView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        query = request.query_params.get("q", "").strip()
        if not query:
            return Response({"detail": "The q query parameter is required."}, status=status.HTTP_400_BAD_REQUEST)
        results = []
        universities = AcademicNode.objects.filter(node_type="university", parent__isnull=True)
        for university in universities:
            tree = reconstruct_tree(university.id)
            for match in tree.search_nodes(query):
                item = serialize_tree_node(match)
                item["university_id"] = str(university.id)
                item["university_name"] = university.name
                item["path"] = [node.name for node in tree.find_path(match.id)]
                results.append(item)
        return Response(results)


class UniversityTraversalsView(APIView):
    permission_classes = [AllowAny]

    def get(self, request, university_id):
        order = request.query_params.get("order", "preorder").strip().lower()
        traversal_methods = {
            "preorder": "preorder",
            "postorder": "postorder",
            "level_order": "level_order",
        }
        if order not in traversal_methods:
            return Response(
                {"detail": "Invalid traversal order. Choose preorder, postorder, or level_order."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        try:
            tree = reconstruct_tree(university_id)
        except TreePersistenceError as exc:
            return Response({"detail": str(exc)}, status=status.HTTP_404_NOT_FOUND)
        nodes = getattr(tree, traversal_methods[order])()
        return Response({
            "order": order,
            "count": len(nodes),
            "nodes": [serialize_tree_node(item) for item in nodes],
        })


class UniversityStatisticsView(APIView):
    permission_classes = [AllowAny]

    def get(self, request, university_id):
        try:
            tree = reconstruct_tree(university_id)
        except TreePersistenceError as exc:
            return Response({"detail": str(exc)}, status=status.HTTP_404_NOT_FOUND)
        return Response({
            "total": tree.count(),
            **{node_type: tree.count(node_type) for node_type in (
                "college", "faculty", "school", "department", "programme",
                "level", "semester", "course",
            )},
        })


class NodeCollectionView(APIView):
    authentication_classes = [TokenAuthentication]
    permission_classes = [IsAdminUser]

    def post(self, request):
        serializer = NodeWriteSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        parent = None
        if data.get("parent_id") is not None:
            parent = get_object_or_404(AcademicNode, pk=data["parent_id"])
        try:
            node = create_academic_node(
                data["name"], data["node_type"], parent=parent,
                metadata=data.get("metadata", {})
            )
        except (TreeError, TreePersistenceError, ValueError, IntegrityError) as exc:
            return Response({"detail": str(exc)}, status=status.HTTP_400_BAD_REQUEST)
        return Response(AcademicNodeSerializer(node, context={"request": request}).data, status=status.HTTP_201_CREATED)


class NodeMutationView(APIView):
    authentication_classes = [TokenAuthentication]

    def get_permissions(self):
        return [AllowAny()] if self.request.method == "GET" else [IsAdminUser()]

    def get(self, request, node_id):
        node = get_object_or_404(AcademicNode, pk=node_id)
        return Response(AcademicNodeSerializer(node, context={"request": request}).data)

    def patch(self, request, node_id):
        get_object_or_404(AcademicNode, pk=node_id)
        serializer = NodeUpdateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            node = update_academic_node(node_id, **serializer.validated_data)
        except (TreeError, TreePersistenceError, ValueError, IntegrityError) as exc:
            return Response({"detail": str(exc)}, status=status.HTTP_400_BAD_REQUEST)
        return Response(AcademicNodeSerializer(node, context={"request": request}).data)

    def delete(self, request, node_id):
        get_object_or_404(AcademicNode, pk=node_id)
        try:
            deleted = delete_academic_node(node_id)
        except (TreeError, TreePersistenceError) as exc:
            return Response({"detail": str(exc)}, status=status.HTTP_400_BAD_REQUEST)
        return Response({"deleted": deleted})


class LoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        user = authenticate(username=request.data.get("username"), password=request.data.get("password"))
        if user is None or not user.is_staff:
            return Response({"detail": "Invalid administrator credentials."}, status=status.HTTP_401_UNAUTHORIZED)
        token, _ = Token.objects.get_or_create(user=user)
        return Response({"token": token.key, "username": user.username})


class LogoutView(APIView):
    authentication_classes = [TokenAuthentication]
    permission_classes = [IsAdminUser]

    def post(self, request):
        Token.objects.filter(user=request.user).delete()
        return Response({"detail": "Logged out successfully."})
