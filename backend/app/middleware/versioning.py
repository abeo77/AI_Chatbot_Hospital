"""
API Versioning Middleware and Utilities

This module provides middleware and utilities for API versioning support.
"""

import logging
from typing import Callable
from fastapi import Request, Response
from starlette.middleware.base import BaseHTTPMiddleware

logger = logging.getLogger(__name__)


class APIVersionMiddleware(BaseHTTPMiddleware):
    """
    Middleware to add API version headers to all responses
    """
    
    def __init__(self, app, api_version: str = "1.1.0"):
        super().__init__(app)
        self.api_version = api_version
    
    async def dispatch(self, request: Request, call_next: Callable) -> Response:
        """
        Add version headers to all API responses
        """
        response = await call_next(request)
        
        # Add API version headers
        response.headers["X-API-Version"] = self.api_version
        
        # Determine endpoint version from path
        path = request.url.path
        if path.startswith("/api/v1/"):
            response.headers["X-Endpoint-Version"] = "v1"
            response.headers["X-Version-Status"] = "stable"
        elif path.startswith("/api/v0/") or path.startswith("/auth/") or path == "/health":
            response.headers["X-Endpoint-Version"] = "v0"
            response.headers["X-Version-Status"] = "legacy"
        else:
            response.headers["X-Endpoint-Version"] = "unknown"
            response.headers["X-Version-Status"] = "unknown"
        
        # Add deprecation warning for v0 endpoints
        if response.headers.get("X-Endpoint-Version") == "v0":
            response.headers["X-Deprecation-Warning"] = "This endpoint version is legacy. Please migrate to v1 endpoints."
        
        return response


def get_version_from_path(path: str) -> dict:
    """
    Extract version information from request path
    
    Args:
        path: Request path
        
    Returns:
        Dictionary with version information
    """
    if path.startswith("/api/v1/"):
        return {
            "version": "v1",
            "status": "stable",
            "base_path": "/api/v1",
            "is_legacy": False
        }
    elif path.startswith("/api/v0/"):
        return {
            "version": "v0", 
            "status": "legacy",
            "base_path": "/api/v0",
            "is_legacy": True
        }
    elif path.startswith("/auth/") or path == "/health":
        return {
            "version": "v0",
            "status": "legacy", 
            "base_path": "",
            "is_legacy": True
        }
    else:
        return {
            "version": "unknown",
            "status": "unknown",
            "base_path": "",
            "is_legacy": False
        }


def add_version_info_to_response(response_data: dict, request: Request) -> dict:
    """
    Add version information to API response data
    
    Args:
        response_data: Original response data
        request: FastAPI request object
        
    Returns:
        Response data with version information added
    """
    version_info = get_version_from_path(request.url.path)
    
    # Add version metadata to response
    if isinstance(response_data, dict):
        response_data["_meta"] = {
            "api_version": "1.1.0",
            "endpoint_version": version_info["version"],
            "version_status": version_info["status"],
            "is_legacy": version_info["is_legacy"],
            "timestamp": request.state.__dict__.get("request_timestamp")
        }
        
        # Add migration hint for legacy endpoints
        if version_info["is_legacy"]:
            response_data["_meta"]["migration_hint"] = f"Consider migrating to v1 equivalent: {request.url.path.replace('/api/v0/', '/api/v1/').replace('/auth/', '/api/v1/auth/').replace('/health', '/api/v1/health')}"
    
    return response_data


class VersionedResponse:
    """
    Utility class for creating versioned API responses
    """
    
    @staticmethod
    def success(data: dict, request: Request, message: str = None) -> dict:
        """Create a successful versioned response"""
        response = {
            "status": "success",
            "data": data
        }
        
        if message:
            response["message"] = message
            
        return add_version_info_to_response(response, request)
    
    @staticmethod
    def error(error: str, request: Request, code: str = None) -> dict:
        """Create an error versioned response"""
        response = {
            "status": "error",
            "error": error
        }
        
        if code:
            response["error_code"] = code
            
        return add_version_info_to_response(response, request)
    
    @staticmethod
    def paginated(data: list, request: Request, total: int = None, page: int = 1, per_page: int = 50) -> dict:
        """Create a paginated versioned response"""
        response = {
            "status": "success",
            "data": data,
            "pagination": {
                "page": page,
                "per_page": per_page,
                "total": total or len(data),
                "has_next": total and (page * per_page) < total if total else False,
                "has_prev": page > 1
            }
        }
        
        return add_version_info_to_response(response, request)
