"""Exceptions raised by academic tree operations."""


class TreeError(Exception):
    """Base exception for invalid tree operations."""


class DuplicateNodeError(TreeError):
    """Raised when a sibling with the same name already exists."""


class InvalidRelationshipError(TreeError):
    """Raised when a parent-child relationship is not allowed."""
