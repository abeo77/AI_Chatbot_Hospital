"""
Middleware package for the Hospital Assistant System

This package contains middleware components for:
- API versioning
- Request/response processing
- Headers management
"""

from .versioning import APIVersionMiddleware, VersionedResponse, get_version_from_path, add_version_info_to_response

__all__ = [
    'APIVersionMiddleware',
    'VersionedResponse', 
    'get_version_from_path',
    'add_version_info_to_response'
]
