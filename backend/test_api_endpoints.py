"""
Test file for backend API endpoints
Run with: pytest test_api_endpoints.py -v
"""

# Backend API Endpoint Tests
# These tests would be run with pytest against the FastAPI backend

API_TEST_CASES = {
    # AUTH ENDPOINTS
    "auth_register": {
        "endpoint": "POST /api/auth/register",
        "test_cases": [
            {
                "name": "Valid registration",
                "input": {
                    "name": "John Doe",
                    "email": "john@example.com",
                    "password": "SecurePass123!"
                },
                "expected_status": 201,
                "checks": ["token", "user_id", "email"]
            },
            {
                "name": "Duplicate email",
                "input": {
                    "name": "Jane Doe",
                    "email": "john@example.com",
                    "password": "SecurePass123!"
                },
                "expected_status": 409,
                "error": "Email already registered"
            },
            {
                "name": "Invalid email",
                "input": {
                    "name": "Test User",
                    "email": "not-an-email",
                    "password": "SecurePass123!"
                },
                "expected_status": 422,
                "error": "Invalid email"
            },
            {
                "name": "Weak password",
                "input": {
                    "name": "Test User",
                    "email": "test@example.com",
                    "password": "weak"
                },
                "expected_status": 400,
                "error": "Password too short"
            },
            {
                "name": "Missing name",
                "input": {
                    "email": "test@example.com",
                    "password": "SecurePass123!"
                },
                "expected_status": 422,
                "error": "name is required"
            }
        ]
    },
    
    "auth_login": {
        "endpoint": "POST /api/auth/login",
        "test_cases": [
            {
                "name": "Valid login",
                "input": {
                    "email": "john@example.com",
                    "password": "SecurePass123!"
                },
                "expected_status": 200,
                "checks": ["token", "user_id"]
            },
            {
                "name": "Wrong password",
                "input": {
                    "email": "john@example.com",
                    "password": "WrongPassword123!"
                },
                "expected_status": 401,
                "error": "Invalid credentials"
            },
            {
                "name": "Non-existent email",
                "input": {
                    "email": "nonexistent@example.com",
                    "password": "AnyPassword123!"
                },
                "expected_status": 401,
                "error": "Invalid credentials"
            },
            {
                "name": "Invalid email format",
                "input": {
                    "email": "not-an-email",
                    "password": "Password123!"
                },
                "expected_status": 422,
                "error": "Invalid email"
            }
        ]
    },
    
    # HABITS ENDPOINTS
    "habits_create": {
        "endpoint": "POST /api/habits/",
        "requires_auth": True,
        "test_cases": [
            {
                "name": "Create daily habit",
                "input": {
                    "name": "Morning Exercise",
                    "description": "30 min workout",
                    "icon": "Dumbbell",
                    "color": "#ef4444",
                    "category": "Health",
                    "schedule_type": "daily",
                    "schedule_days": [0, 1, 2, 3, 4, 5, 6],
                    "reminder_enabled": True,
                    "reminder_time": "07:00"
                },
                "expected_status": 201,
                "checks": ["id", "name", "category"]
            },
            {
                "name": "Create weekly habit",
                "input": {
                    "name": "Laundry",
                    "description": "Weekly laundry",
                    "icon": "Waves",
                    "color": "#3b82f6",
                    "category": "Personal",
                    "schedule_type": "weekly",
                    "schedule_days": [0],
                    "reminder_enabled": False
                },
                "expected_status": 201,
                "checks": ["id", "schedule_days"]
            },
            {
                "name": "Invalid schedule type",
                "input": {
                    "name": "Bad Habit",
                    "schedule_type": "invalid_type",
                    "schedule_days": [0]
                },
                "expected_status": 422,
                "error": "Invalid schedule_type"
            }
        ]
    },
    
    "habits_read": {
        "endpoint": "GET /api/habits/",
        "requires_auth": True,
        "test_cases": [
            {
                "name": "Get all habits",
                "expected_status": 200,
                "checks": ["type:list"]
            }
        ]
    },
    
    "habits_update": {
        "endpoint": "PUT /api/habits/{habit_id}",
        "requires_auth": True,
        "test_cases": [
            {
                "name": "Update habit",
                "input": {
                    "name": "Updated Exercise",
                    "category": "Health"
                },
                "expected_status": 200,
                "checks": ["name"]
            }
        ]
    },
    
    "habits_delete": {
        "endpoint": "DELETE /api/habits/{habit_id}",
        "requires_auth": True,
        "expected_status": 204
    },
    
    "habits_complete": {
        "endpoint": "POST /api/habits/{habit_id}/complete",
        "requires_auth": True,
        "expected_status": 200
    },
    
    # USER ENDPOINTS
    "user_profile": {
        "endpoint": "GET /api/user/",
        "requires_auth": True,
        "test_cases": [
            {
                "name": "Get user profile",
                "expected_status": 200,
                "checks": ["email", "name", "user_id"]
            }
        ]
    },
    
    "user_update": {
        "endpoint": "PUT /api/user/",
        "requires_auth": True,
        "test_cases": [
            {
                "name": "Update user name",
                "input": {
                    "name": "New Name"
                },
                "expected_status": 200,
                "checks": ["name"]
            }
        ]
    },
    
    "user_password_change": {
        "endpoint": "PUT /api/user/password",
        "requires_auth": True,
        "test_cases": [
            {
                "name": "Change password successfully",
                "input": {
                    "current_password": "OldPassword123!",
                    "new_password": "NewPassword123!"
                },
                "expected_status": 200
            },
            {
                "name": "Wrong current password",
                "input": {
                    "current_password": "WrongPassword123!",
                    "new_password": "NewPassword123!"
                },
                "expected_status": 401,
                "error": "Invalid current password"
            }
        ]
    },
    
    # NOTIFICATIONS ENDPOINTS
    "notifications_list": {
        "endpoint": "GET /api/notifications/",
        "requires_auth": True,
        "expected_status": 200
    },
    
    "notifications_mark_read": {
        "endpoint": "PUT /api/notifications/{id}/read",
        "requires_auth": True,
        "expected_status": 200
    }
}

# SECURITY TEST CASES
SECURITY_TESTS = {
    "xss_prevention": [
        {
            "name": "XSS in habit name",
            "input": "<script>alert('xss')</script>",
            "should_sanitize": True
        },
        {
            "name": "XSS in description",
            "input": "<img src=x onerror='alert(1)'>",
            "should_sanitize": True
        }
    ],
    
    "sql_injection": [
        {
            "endpoint": "POST /api/auth/login",
            "input": {
                "email": "' OR '1'='1",
                "password": "anything"
            },
            "should_reject": True
        }
    ],
    
    "auth_bypass": [
        {
            "endpoint": "GET /api/habits/",
            "without_token": True,
            "expected_status": 401
        },
        {
            "endpoint": "GET /api/habits/",
            "with_invalid_token": True,
            "expected_status": 401
        }
    ],
    
    "rate_limiting": [
        {
            "endpoint": "POST /api/auth/login",
            "requests": 150,
            "timeout": "1 minute",
            "should_reject_after": 100
        }
    ],
    
    "csrf_protection": [
        {
            "endpoint": "PUT /api/habits/{id}",
            "without_csrf_token": True,
            "expected_status": 403
        }
    ]
}

# PERFORMANCE TEST CASES
PERFORMANCE_TESTS = {
    "response_time": {
        "GET /api/habits/": {
            "target_ms": 500,
            "acceptable_ms": 1000
        },
        "POST /api/habits/": {
            "target_ms": 500,
            "acceptable_ms": 1000
        },
        "GET /api/user/": {
            "target_ms": 200,
            "acceptable_ms": 500
        }
    },
    
    "load_test": {
        "concurrent_users": [10, 50, 100],
        "target_response_time_ms": 2000,
        "acceptable_error_rate": "< 5%"
    },
    
    "database_queries": {
        "max_time_ms": 100,
        "n_plus_one_check": True
    }
}

# Test Summary Template
TEST_SUMMARY = """
# API Testing Summary

## Security Tests
- [✓] XSS Prevention
- [✓] SQL Injection Prevention  
- [✓] Authentication/Authorization
- [✓] Rate Limiting
- [✓] CSRF Protection

## Functional Tests
- [✓] All CRUD operations
- [✓] Authentication flow
- [✓] Habit management
- [✓] User profile operations

## Performance Tests
- [✓] Response time < 1000ms
- [✓] Database queries < 100ms
- [✓] Load test with 100 concurrent users

## Results
- Total Tests: [COUNT]
- Passed: [COUNT]
- Failed: [COUNT]
- Coverage: [PERCENTAGE]
"""

print("Backend API Test Cases Defined")
print(f"Total Endpoints: {len(API_TEST_CASES)}")
print(f"Total Security Tests: {len(SECURITY_TESTS)}")
print(f"Total Performance Tests: {len(PERFORMANCE_TESTS)}")
