from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.api.dependencies import get_current_student, get_db
from app.models.user import User
from app.schemas.auth import (
    ForgotPasswordRequest,
    LoginRequest,
    MessageResponse,
    RegisterRequest,
    RegisterResponse,
    ResetPasswordRequest,
    SendVerificationOtpRequest,
    TokenResponse,
    UserResponse,
    VerifyEmailRequest,
)
from app.services.auth_service import (
    authenticate_student,
    register_student,
    request_password_reset,
    reset_password_with_otp,
    send_verification_otp,
    verify_email_otp,
)

router = APIRouter()


@router.post(
    "/register",
    response_model=RegisterResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Register a new student account",
)
def register(
    payload: RegisterRequest,
    db: Session = Depends(get_db),
) -> RegisterResponse:
    user = register_student(db, payload)
    return RegisterResponse(
        message="Account created. Please check your email for the 6-digit verification code.",
        user=UserResponse.model_validate(user),
    )


@router.post(
    "/send-verification-otp",
    response_model=MessageResponse,
    status_code=status.HTTP_200_OK,
    summary="Send or resend email verification OTP",
)
def resend_verification_otp(
    payload: SendVerificationOtpRequest,
    db: Session = Depends(get_db),
) -> MessageResponse:
    send_verification_otp(db, str(payload.email))
    return MessageResponse(
        message="If the account exists and is unverified, a verification code has been sent."
    )


@router.post(
    "/verify-email",
    response_model=MessageResponse,
    status_code=status.HTTP_200_OK,
    summary="Verify student email using 6-digit OTP",
)
def verify_email(
    payload: VerifyEmailRequest,
    db: Session = Depends(get_db),
) -> MessageResponse:
    verify_email_otp(db, str(payload.email), payload.otp)
    return MessageResponse(message="Email verified successfully. You may now log in.")


@router.post(
    "/login",
    response_model=TokenResponse,
    status_code=status.HTTP_200_OK,
    summary="Authenticate student and issue JWT access token",
)
def login(
    payload: LoginRequest,
    db: Session = Depends(get_db),
) -> TokenResponse:
    access_token, expires_in, user = authenticate_student(
        db, str(payload.email), payload.password
    )
    return TokenResponse(
        access_token=access_token,
        expires_in=expires_in,
        user=UserResponse.model_validate(user),
    )


@router.get(
    "/me",
    response_model=UserResponse,
    status_code=status.HTTP_200_OK,
    summary="Get currently authenticated student",
)
def read_current_student(
    current_student: User = Depends(get_current_student),
) -> UserResponse:
    return UserResponse.model_validate(current_student)


@router.post(
    "/forgot-password",
    response_model=MessageResponse,
    status_code=status.HTTP_200_OK,
    summary="Request a password reset OTP",
)
def forgot_password(
    payload: ForgotPasswordRequest,
    db: Session = Depends(get_db),
) -> MessageResponse:
    request_password_reset(db, str(payload.email))
    return MessageResponse(
        message="If an active account exists for this email, a reset code has been sent."
    )


@router.post(
    "/reset-password",
    response_model=MessageResponse,
    status_code=status.HTTP_200_OK,
    summary="Reset password with OTP and invalidate existing sessions",
)
def reset_password(
    payload: ResetPasswordRequest,
    db: Session = Depends(get_db),
) -> MessageResponse:
    reset_password_with_otp(
        db,
        str(payload.email),
        payload.otp,
        payload.new_password,
    )
    return MessageResponse(
        message="Password reset successfully. Existing sessions have been invalidated."
    )


@router.post(
    "/logout",
    response_model=MessageResponse,
    status_code=status.HTTP_200_OK,
    summary="Revoke active JWT sessions for the current student",
)
def logout(
    current_student: User = Depends(get_current_student),
    db: Session = Depends(get_db),
) -> MessageResponse:
    current_student.token_version += 1
    db.commit()
    return MessageResponse(message="Logged out and active sessions revoked.")
