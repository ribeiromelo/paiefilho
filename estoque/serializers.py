from rest_framework import serializers
from .models import Estoque, EstoqueLog

class EstoqueSerializer(serializers.ModelSerializer):
    class Meta:
        model = Estoque
        fields = "__all__"

class EstoqueLogSerializer(serializers.ModelSerializer):
    class Meta:
        model = EstoqueLog
        fields = "__all__"
