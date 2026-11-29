from rest_framework import serializers

from .models import AcademicNode


class AcademicNodeSerializer(serializers.ModelSerializer):
    parent_id = serializers.UUIDField(source="parent.id", read_only=True)

    class Meta:
        model = AcademicNode
        fields = ("id", "name", "node_type", "parent_id", "metadata", "created_at", "updated_at")


class NodeWriteSerializer(serializers.Serializer):
    name = serializers.CharField(max_length=255)
    node_type = serializers.ChoiceField(choices=[value for value, _ in AcademicNode.NODE_TYPES])
    parent_id = serializers.UUIDField(required=False, allow_null=True)
    metadata = serializers.DictField(required=False)


class NodeUpdateSerializer(serializers.Serializer):
    name = serializers.CharField(max_length=255, required=False)
    node_type = serializers.ChoiceField(choices=[value for value, _ in AcademicNode.NODE_TYPES], required=False)
    metadata = serializers.DictField(required=False)
