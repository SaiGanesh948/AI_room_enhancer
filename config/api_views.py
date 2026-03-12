import traceback

from django.contrib.auth import authenticate, login, logout
from django.db.models import Avg
from django.middleware.csrf import get_token

from rest_framework import serializers, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response

from accounts.models import UserProfile
from redesign.models import Feedback, RedesignResult, RoomUpload


# ──────────────────────────────────────────────────────────────
# Serializers
# ──────────────────────────────────────────────────────────────

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserProfile
        fields = ('id', 'username', 'email')


class RoomUploadListSerializer(serializers.ModelSerializer):
    style_display = serializers.CharField(source='get_style_display', read_only=True)
    original_image = serializers.SerializerMethodField()
    result_pk = serializers.SerializerMethodField()
    created_at = serializers.SerializerMethodField()

    class Meta:
        model = RoomUpload
        fields = ('id', 'style', 'style_display', 'status', 'original_image', 'result_pk', 'created_at')

    def get_original_image(self, obj):
        if obj.original_image:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(obj.original_image.url)
            return obj.original_image.url
        return None

    def get_result_pk(self, obj):
        try:
            return obj.result.pk
        except (RedesignResult.DoesNotExist, AttributeError):
            return None

    def get_created_at(self, obj):
        return obj.created_at.strftime('%b %d, %Y at %H:%M')


class FeedbackListSerializer(serializers.ModelSerializer):
    style_display = serializers.SerializerMethodField()
    redesign_pk = serializers.IntegerField(source='redesign.pk', read_only=True)
    created_at = serializers.SerializerMethodField()

    class Meta:
        model = Feedback
        fields = ('id', 'comment', 'rating', 'style_display', 'redesign_pk', 'created_at')

    def get_style_display(self, obj):
        return obj.redesign.room_upload.get_style_display()

    def get_created_at(self, obj):
        return obj.created_at.strftime('%b %d at %H:%M')


class ResultDetailSerializer(serializers.ModelSerializer):
    style_display = serializers.SerializerMethodField()
    original_image = serializers.SerializerMethodField()
    redesigned_image = serializers.SerializerMethodField()
    feedback_list = serializers.SerializerMethodField()
    created_at = serializers.SerializerMethodField()

    class Meta:
        model = RedesignResult
        fields = ('id', 'style_display', 'original_image', 'redesigned_image',
                  'prompt_text', 'ai_model_name', 'feedback_list', 'created_at')

    def get_style_display(self, obj):
        return obj.room_upload.get_style_display()

    def _build_uri(self, image_field):
        if not image_field:
            return None
        request = self.context.get('request')
        if request:
            return request.build_absolute_uri(image_field.url)
        return image_field.url

    def get_original_image(self, obj):
        return self._build_uri(obj.room_upload.original_image)

    def get_redesigned_image(self, obj):
        return self._build_uri(obj.redesigned_image)

    def get_feedback_list(self, obj):
        feedbacks = obj.feedback.all().order_by('-created_at')
        return [{
            'id': fb.id,
            'comment': fb.comment,
            'rating': fb.rating,
            'created_at': fb.created_at.strftime('%b %d, %Y • %H:%M'),
        } for fb in feedbacks]

    def get_created_at(self, obj):
        return obj.created_at.strftime('%b %d, %Y')


# ──────────────────────────────────────────────────────────────
# Auth Views
# ──────────────────────────────────────────────────────────────

@api_view(['GET'])
@permission_classes([AllowAny])
def get_user(request):
    """Return current user or null. Also sets CSRF cookie."""
    try:
        # Force CSRF cookie to be set
        get_token(request)
        if request.user.is_authenticated:
            return Response(UserSerializer(request.user).data)
        return Response(None, status=status.HTTP_401_UNAUTHORIZED)
    except Exception as e:
        print(f"[get_user ERROR] {e}")
        traceback.print_exc()
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['POST'])
@permission_classes([AllowAny])
def login_api(request):
    try:
        username = request.data.get('username', '')
        password = request.data.get('password', '')

        if not username or not password:
            return Response(
                {'non_field_errors': ['Username and password are required.']},
                status=status.HTTP_400_BAD_REQUEST
            )

        user = authenticate(request, username=username, password=password)
        if user is None:
            return Response(
                {'non_field_errors': ['Invalid username or password.']},
                status=status.HTTP_400_BAD_REQUEST
            )

        login(request, user)
        return Response({'user': UserSerializer(user).data})
    except Exception as e:
        print(f"[login ERROR] {e}")
        traceback.print_exc()
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['POST'])
@permission_classes([AllowAny])
def register_api(request):
    try:
        username = request.data.get('username', '').strip()
        email = request.data.get('email', '').strip()
        password = request.data.get('password', '')
        password2 = request.data.get('password2', '')

        errors = {}
        if not username:
            errors['username'] = ['Username is required.']
        if not email:
            errors['email'] = ['Email is required.']
        if not password:
            errors['password'] = ['Password is required.']
        elif len(password) < 8:
            errors['password'] = ['Password must be at least 8 characters.']
        if password and password != password2:
            errors['password2'] = ['Passwords do not match.']

        if not errors:
            if UserProfile.objects.filter(username=username).exists():
                errors['username'] = ['A user with that username already exists.']
            if email and UserProfile.objects.filter(email=email).exists():
                errors['email'] = ['A user with that email already exists.']

        if errors:
            return Response(errors, status=status.HTTP_400_BAD_REQUEST)

        user = UserProfile.objects.create_user(username=username, email=email, password=password)
        login(request, user)
        return Response({'user': UserSerializer(user).data}, status=status.HTTP_201_CREATED)
    except Exception as e:
        print(f"[register ERROR] {e}")
        traceback.print_exc()
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def logout_api(request):
    logout(request)
    return Response({'detail': 'Logged out.'})


# ──────────────────────────────────────────────────────────────
# Dashboard View
# ──────────────────────────────────────────────────────────────

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def dashboard_api(request):
    try:
        user = request.user
        recent_uploads = (
            RoomUpload.objects.filter(user=user)
            .order_by('-created_at')[:6]
        )
        recent_feedback = (
            Feedback.objects.filter(user=user)
            .select_related('redesign', 'redesign__room_upload')
            .order_by('-created_at')[:5]
        )

        total_redesigns = RoomUpload.objects.filter(user=user).count()
        completed_redesigns = RoomUpload.objects.filter(
            user=user, status=RoomUpload.STATUS_COMPLETED
        ).count()

        # Compute real average rating
        rating_agg = Feedback.objects.filter(user=user).aggregate(avg=Avg('rating'))
        avg_rating = rating_agg['avg'] or 0
        feedback_count = Feedback.objects.filter(user=user).count()

        return Response({
            'total_redesigns': total_redesigns,
            'completed_redesigns': completed_redesigns,
            'avg_rating': avg_rating,
            'feedback_count': feedback_count,
            'recent_uploads': RoomUploadListSerializer(
                recent_uploads, many=True, context={'request': request}
            ).data,
            'recent_feedback': FeedbackListSerializer(
                recent_feedback, many=True, context={'request': request}
            ).data,
        })
    except Exception as e:
        print(f"[dashboard ERROR] {e}")
        traceback.print_exc()
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


# ──────────────────────────────────────────────────────────────
# Redesign Views
# ──────────────────────────────────────────────────────────────

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def upload_room_api(request):
    image = request.FILES.get('original_image')
    style_val = request.data.get('style', 'modern')
    custom_ideas = request.data.get('custom_ideas', '')

    if not image:
        return Response({'error': 'An image is required.'}, status=status.HTTP_400_BAD_REQUEST)

    room_upload = RoomUpload.objects.create(
        user=request.user,
        original_image=image,
        style=style_val,
        custom_ideas=custom_ideas,
        status=RoomUpload.STATUS_PROCESSING,
    )

    prompt = (
        f"Redesign this room in {style_val} interior design style with "
        f"{custom_ideas}, realistic lighting, high-quality modern interior."
    )

    try:
        from redesign.models import AIPromptHistory
        from redesign.ai_service import generate_room_redesign as gen

        redesigned_rel_path, metadata = gen(
            image_path=room_upload.original_image.path,
            prompt=prompt,
            style=style_val,
            user_ideas=custom_ideas,
        )
        room_upload.status = RoomUpload.STATUS_COMPLETED
        room_upload.save(update_fields=['status'])

        result = RedesignResult.objects.create(
            room_upload=room_upload,
            redesigned_image=redesigned_rel_path,
            prompt_text=prompt,
            ai_model_name=metadata.get('engine', ''),
        )

        AIPromptHistory.objects.create(
            user=request.user,
            room_upload=room_upload,
            style=style_val,
            user_ideas=custom_ideas,
            prompt=prompt,
            response_metadata=metadata,
        )

        return Response({'id': result.pk}, status=status.HTTP_201_CREATED)

    except Exception as exc:
        room_upload.status = RoomUpload.STATUS_FAILED
        room_upload.save(update_fields=['status'])
        return Response(
            {'error': str(exc)},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def result_detail_api(request, pk):
    try:
        result = (
            RedesignResult.objects
            .select_related('room_upload', 'room_upload__user')
            .get(pk=pk, room_upload__user=request.user)
        )
    except RedesignResult.DoesNotExist:
        return Response({'error': 'Not found.'}, status=status.HTTP_404_NOT_FOUND)

    return Response(ResultDetailSerializer(result, context={'request': request}).data)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def submit_feedback_api(request, pk):
    try:
        result = (
            RedesignResult.objects
            .select_related('room_upload', 'room_upload__user')
            .get(pk=pk, room_upload__user=request.user)
        )
    except RedesignResult.DoesNotExist:
        return Response({'error': 'Not found.'}, status=status.HTTP_404_NOT_FOUND)

    comment = request.data.get('comment', '').strip()
    rating = request.data.get('rating', 5)

    if not comment:
        return Response({'error': 'Comment is required.'}, status=status.HTTP_400_BAD_REQUEST)

    try:
        rating = max(1, min(5, int(rating)))
    except (ValueError, TypeError):
        rating = 5

    Feedback.objects.create(
        user=request.user,
        redesign=result,
        comment=comment,
        rating=rating,
    )
    return Response({'detail': 'Feedback submitted.'}, status=status.HTTP_201_CREATED)
