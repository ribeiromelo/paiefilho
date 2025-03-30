from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Estoque, EstoqueLog
from .serializers import EstoqueSerializer, EstoqueLogSerializer

class EstoqueViewSet(viewsets.ModelViewSet):
    queryset = Estoque.objects.all()
    serializer_class = EstoqueSerializer

    @action(detail=False, methods=['post'], url_path='verificar')
    def verificar_estoque(self, request):
        log = EstoqueLog.objects.create()
        serializer = EstoqueLogSerializer(log)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    @action(detail=False, methods=['get'], url_path='verificacoes')
    def listar_logs(self, request):
        logs = EstoqueLog.objects.all().order_by('-data')
        serializer = EstoqueLogSerializer(logs, many=True)
        return Response(serializer.data)
