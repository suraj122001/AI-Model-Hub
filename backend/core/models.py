from django.db import models


class Provider(models.Model):

    name = models.CharField(max_length=150, unique=True)

    slug = models.SlugField(max_length=170, unique=True)

    description = models.TextField(blank=True)

    website = models.URLField(blank=True)

    documentation_url = models.URLField(blank=True)

    api_signup_url = models.URLField(blank=True)

    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['name']

    def __str__(self):
        return self.name

class Category(models.Model):

    name = models.CharField(max_length=100, unique=True)

    slug = models.SlugField(max_length=120, unique=True)

    description = models.TextField(blank=True)

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name
    
class AIModel(models.Model):

    MODEL_TYPES = [
        ('llm', 'Large Language Model'),
        ('image', 'Image Model'),
        ('audio', 'Audio Model'),
        ('video', 'Video Model'),
        ('embedding', 'Embedding Model'),
        ('multimodal', 'Multimodal Model'),
        ('other', 'Other'),
    ]

    provider = models.ForeignKey(
        Provider,
        on_delete=models.CASCADE,
        related_name='models'
    )

    categories = models.ManyToManyField(
        Category,
        related_name='models',
        blank=True
    )

    name = models.CharField(max_length=200)

    slug = models.SlugField(max_length=220)

    model_identifier = models.CharField(max_length=250)

    description = models.TextField(blank=True)

    model_type = models.CharField(
        max_length=20,
        choices=MODEL_TYPES,
        default='other'
    )

    context_window = models.PositiveIntegerField(
        null=True,
        blank=True
    )

    input_modalities = models.JSONField(default=list, blank=True)

    output_modalities = models.JSONField(default=list, blank=True)

    supports_api = models.BooleanField(default=False)

    is_open_weights = models.BooleanField(default=False)

    license_name = models.CharField(max_length=150, blank=True)

    release_date = models.DateField(null=True, blank=True)

    official_url = models.URLField(blank=True)

    documentation_url = models.URLField(blank=True)

    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['name']

        constraints = [
            models.UniqueConstraint(
                fields=['provider', 'slug'],
                name='unique_model_per_provider'
            )
        ]

    def __str__(self):
        return f"{self.name} - {self.provider.name}"
    
class PricingRecord(models.Model):

    BILLING_UNITS = [
        ('input_tokens_million', 'Input Tokens per Million'),
        ('output_tokens_million', 'Output Tokens per Million'),
        ('cached_tokens_million', 'Cached Tokens per Million'),
        ('image', 'Per Image'),
        ('audio_minute', 'Per Audio Minute'),
        ('video_second', 'Per Video Second'),
        ('request', 'Per Request'),
        ('embedding_tokens_million', 'Embedding Tokens per Million'),
        ('other', 'Other'),
    ]

    model = models.ForeignKey(
        AIModel,
        on_delete=models.CASCADE,
        related_name='pricing_records'
    )

    billing_unit = models.CharField(
        max_length=40,
        choices=BILLING_UNITS
    )

    price = models.DecimalField(
        max_digits=16,
        decimal_places=8
    )

    currency = models.CharField(
        max_length=3,
        default='USD'
    )

    effective_from = models.DateField(null=True, blank=True)

    source_url = models.URLField(blank=True)

    verified_at = models.DateTimeField(null=True, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-effective_from']

    def __str__(self):
        return f"{self.model.name} - {self.billing_unit} - {self.price}"
class BenchmarkResult(models.Model):

    RESULT_TYPES = [
        ('provider_reported', 'Provider Reported'),
        ('independent', 'Independent Evaluation'),
        ('platform_tested', 'Platform Tested'),
        ('community', 'Community Submitted'),
    ]

    model = models.ForeignKey(
        AIModel,
        on_delete=models.CASCADE,
        related_name='benchmark_results'
    )

    benchmark_name = models.CharField(max_length=200)

    score = models.DecimalField(
        max_digits=16,
        decimal_places=6
    )

    score_unit = models.CharField(max_length=50)

    dataset = models.CharField(max_length=200, blank=True)

    methodology = models.TextField(blank=True)

    result_type = models.CharField(
        max_length=30,
        choices=RESULT_TYPES
    )

    source_url = models.URLField(blank=True)

    tested_at = models.DateField(null=True, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['benchmark_name', '-tested_at']

    def __str__(self):
        return f"{self.model.name} - {self.benchmark_name}"
class DataSource(models.Model):

    name = models.CharField(max_length=200)

    source_url = models.URLField(unique=True)

    description = models.TextField(blank=True)

    last_synced_at = models.DateTimeField(null=True, blank=True)

    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name