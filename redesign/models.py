from django.conf import settings
from django.db import models


class RoomUpload(models.Model):
    STYLE_MODERN = "modern"
    STYLE_MINIMALIST = "minimalist"
    STYLE_LUXURY = "luxury"
    STYLE_SCANDINAVIAN = "scandinavian"
    STYLE_TRADITIONAL = "traditional"

    STYLE_CHOICES = [
        (STYLE_MODERN, "Modern"),
        (STYLE_MINIMALIST, "Minimalist"),
        (STYLE_LUXURY, "Luxury"),
        (STYLE_SCANDINAVIAN, "Scandinavian"),
        (STYLE_TRADITIONAL, "Traditional"),
    ]

    STATUS_PROCESSING = "processing"
    STATUS_COMPLETED = "completed"
    STATUS_FAILED = "failed"
    STATUS_CHOICES = [
        (STATUS_PROCESSING, "Processing"),
        (STATUS_COMPLETED, "Completed"),
        (STATUS_FAILED, "Failed"),
    ]

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="room_uploads",
    )
    original_image = models.ImageField(upload_to="rooms/originals/")
    style = models.CharField(max_length=32, choices=STYLE_CHOICES)
    custom_ideas = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    status = models.CharField(
        max_length=16,
        choices=STATUS_CHOICES,
        default=STATUS_PROCESSING,
    )

    def __str__(self) -> str:
        return f"{self.user.username} - {self.get_style_display()} - {self.created_at:%Y-%m-%d}"


class RedesignResult(models.Model):
    room_upload = models.OneToOneField(
        RoomUpload,
        on_delete=models.CASCADE,
        related_name="result",
    )
    redesigned_image = models.ImageField(upload_to="rooms/redesigned/")
    prompt_text = models.TextField()
    ai_model_name = models.CharField(max_length=128, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self) -> str:
        return f"Result for {self.room_upload_id}"


class Feedback(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="feedback_entries",
    )
    redesign = models.ForeignKey(
        RedesignResult,
        on_delete=models.CASCADE,
        related_name="feedback",
    )
    comment = models.TextField()
    rating = models.IntegerField(default=5)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self) -> str:
        return f"Feedback by {self.user.username} on {self.redesign_id}"


class AIPromptHistory(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="ai_prompts",
    )
    room_upload = models.ForeignKey(
        RoomUpload,
        on_delete=models.CASCADE,
        related_name="prompt_history",
    )
    style = models.CharField(max_length=32)
    user_ideas = models.TextField(blank=True)
    prompt = models.TextField()
    response_metadata = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self) -> str:
        return f"Prompt for {self.user.username} at {self.created_at:%Y-%m-%d %H:%M}"

