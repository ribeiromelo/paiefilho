import React, { useState, useEffect } from "react";
import Layout from "../components/Layout";
import { jsPDF } from "jspdf";
import API_BASE_URL from "../config";

const Credito = () => {
    const [creditos, setCreditos] = useState([]);
    const [nome, setNome] = useState("");
    const [valor, setValor] = useState("");
    const [prazo, setPrazo] = useState("semanal");
    const [paginaAtual, setPaginaAtual] = useState(1);
    const registrosPorPagina = 20;

    // Carregar créditos da API
    useEffect(() => {
        const carregarCreditos = async () => {
            const token = localStorage.getItem("access_token");
            try {
                const response = await fetch(`${API_BASE_URL}/api/credito/`, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });
                if (!response.ok) {
                    throw new Error("Erro ao carregar créditos");
                }
                const data = await response.json();
                setCreditos(Array.isArray(data) ? data : []);
            } catch (err) {
                console.error("Erro ao carregar créditos:", err);
                setCreditos([]);
            }
        };
        carregarCreditos();
    }, []);

    // Adicionar novo crédito
    const handleAddCredito = async () => {
        if (!nome || !valor || !prazo) {
            alert("Preencha todos os campos obrigatórios!");
            return;
        }

        const token = localStorage.getItem("access_token");

        try {
            const response = await fetch(`${API_BASE_URL}/api/credito/`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    nome,
                    valor: parseFloat(valor).toFixed(2),
                    prazo,
                    status: "por pagar",
                }),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || "Erro ao adicionar crédito");
            }

            const novoCredito = await response.json();
            setCreditos(prev => [...prev, novoCredito]);
            setNome("");
            setValor("");
            setPrazo("semanal");
        } catch (err) {
            console.error("Erro ao adicionar crédito:", err);
            alert(err.message || "Erro ao adicionar crédito. Verifique os dados e tente novamente.");
        }
    };

    // Atualizar status
    const handleUpdateStatus = async (id, novoStatus) => {
        const token = localStorage.getItem("access_token");

        try {
            const response = await fetch(`${API_BASE_URL}/api/credito/${id}/`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ status: novoStatus }),
            });

            if (!response.ok) {
                throw new Error("Erro ao atualizar crédito");
            }

            const data = await response.json();
            setCreditos(prev => prev.filter(credito => credito.id !== id)); // Remove o crédito marcado como pago
        } catch (err) {
            console.error("Erro ao atualizar crédito:", err);
            alert("Erro ao atualizar status do crédito");
        }
    };

    // Exportar para PDF
    const exportarPDF = async () => {
        try {
            // Carrega as bibliotecas se necessário
            if (typeof window.jsPDF === 'undefined') {
                await loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js');
            }
            
            if (typeof window.jspdf !== 'undefined' && typeof window.jspdf.autoTable === 'undefined') {
                await loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.5.28/jspdf.plugin.autotable.min.js');
            }
        
            const { jsPDF } = window.jspdf || window;
            const doc = new jsPDF();
        
            // 1. ADICIONANDO A LOGOMARCA
            const logoUrl = 'https://i.ibb.co/pBySDZw/logo.png';
            await addImageFromUrl(doc, logoUrl, 15, 10, 30, 15);
        
            // 2. CABEÇALHO
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(18);
            doc.setTextColor(40, 53, 147);
            doc.text('Relatório de Créditos Pendentes', 105, 20, { align: 'center' });
        
            // 3. TABELA DE DADOS
            doc.autoTable({
                head: [['#', 'Nome', 'Valor (R$)', 'Prazo', 'Status']],
                body: creditos
                    .filter(c => c.status === "por pagar")
                    .slice(0, 20)
                    .map((credito, index) => [
                        index + 1,
                        credito.nome,
                        `R$ ${Number(credito.valor).toFixed(2)}`,
                        formatPrazo(credito.prazo),
                        credito.status === "pago" ? "Pago" : "Pendente"
                    ]),
                startY: 35,
                headStyles: {
                    fillColor: [40, 53, 147],
                    textColor: 255,
                    fontStyle: 'bold'
                },
                margin: { top: 40 }
            });
        
            // 4. SALVAR
            doc.save(`relatorio_creditos_${new Date().toISOString().slice(0, 10)}.pdf`);
        } catch (error) {
            console.error('Erro ao gerar PDF:', error);
            alert('Erro ao exportar PDF. Verifique o console para detalhes.');
        }
    };
    
    // Funções auxiliares
    function loadScript(src) {
        return new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = src;
            script.onload = resolve;
            script.onerror = () => reject(new Error(`Erro ao carregar script: ${src}`));
            document.head.appendChild(script);
        });
    }
    
    function addImageFromUrl(doc, url, x, y, width, height) {
        return new Promise((resolve) => {
            const img = new Image();
            img.crossOrigin = 'Anonymous';
            img.onload = () => {
                doc.addImage(img, 'PNG', x, y, width, height);
                resolve();
            };
            img.onerror = () => {
                console.warn('Logo não carregada, continuando sem ela...');
                resolve();
            };
            img.src = url;
        });
    }

    const formatPrazo = (prazo) => {
        const formatos = {
            'semanal': 'Semanal',
            '15dias': '15 dias',
            '45dias': '45 dias'
        };
        return formatos[prazo] || prazo;
    };

    // Filtra apenas os créditos pendentes
    const creditosPendentes = creditos.filter(credito => credito.status === "por pagar");
    
    // Paginação
    const indiceInicial = (paginaAtual - 1) * registrosPorPagina;
    const indiceFinal = indiceInicial + registrosPorPagina;
    const creditosPaginados = creditosPendentes.slice(indiceInicial, indiceFinal);
    const totalPaginas = Math.ceil(creditosPendentes.length / registrosPorPagina);

    return (
        <Layout>
            <div className="min-h-screen bg-gray-50 p-6">
                <div className="max-w-7xl mx-auto">
                    <h1 className="text-3xl font-bold text-gray-800 mb-8 text-center">Registro de Créditos</h1>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        {/* Formulário de Cadastro */}
                        <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100">
                            <div className="flex items-center mb-6">
                                <div className="bg-blue-500 w-2 h-8 rounded-full mr-3"></div>
                                <h2 className="text-xl font-semibold text-gray-700">Novo Crédito</h2>
                            </div>
                            
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Nome do Devedor*</label>
                                    <input
                                        type="text"
                                        placeholder="Nome completo"
                                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                                        value={nome}
                                        onChange={(e) => setNome(e.target.value)}
                                        required
                                    />
                                </div>
                                
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Valor (R$)*</label>
                                    <input
                                        type="number"
                                        placeholder="0.00"
                                        step="0.01"
                                        min="0"
                                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                                        value={valor}
                                        onChange={(e) => setValor(e.target.value)}
                                        required
                                    />
                                </div>
                                
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Prazo*</label>
                                    <select
                                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                                        value={prazo}
                                        onChange={(e) => setPrazo(e.target.value)}
                                        required
                                    >
                                        <option value="semanal">Semanal</option>
                                        <option value="15dias">15 dias</option>
                                        <option value="45dias">45 dias</option>
                                    </select>
                                </div>
                                
                                <button
                                    onClick={handleAddCredito}
                                    className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition duration-300 font-medium mt-2 shadow-md hover:shadow-lg"
                                >
                                    Adicionar Crédito
                                </button>
                            </div>
                        </div>

                        {/* Tabela de Créditos */}
                        <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100">
                            <div className="flex justify-between items-center mb-6">
                                <div className="flex items-center">
                                    <div className="bg-green-500 w-2 h-8 rounded-full mr-3"></div>
                                    <h2 className="text-xl font-semibold text-gray-700">Créditos Pendentes</h2>
                                </div>
                                <button
                                    onClick={exportarPDF}
                                    className="flex items-center bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition duration-300 text-sm font-medium shadow hover:shadow-md"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10" />
                                    </svg>
                                    Exportar
                                </button>
                            </div>

                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nome</th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Valor</th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Prazo</th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ação</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200">
                                        {creditosPaginados.length === 0 ? (
                                            <tr>
                                                <td colSpan="5" className="px-4 py-6 text-center text-gray-500">
                                                    Nenhum crédito pendente.
                                                </td>
                                            </tr>
                                        ) : (
                                            creditosPaginados.map((credito) => (
                                                <tr key={credito.id} className="hover:bg-gray-50 transition">
                                                    <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">{credito.nome}</td>
                                                    <td className="px-4 py-3 whitespace-nowrap text-sm text-red-600 font-medium">
                                                        R$ {Number(credito.valor).toLocaleString('pt-BR', {minimumFractionDigits: 2})}
                                                    </td>
                                                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
                                                        {formatPrazo(credito.prazo)}
                                                    </td>
                                                    <td className="px-4 py-3 whitespace-nowrap">
                                                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                                            credito.status === "pago" 
                                                                ? "bg-green-100 text-green-800" 
                                                                : "bg-red-100 text-red-800"
                                                        }`}>
                                                            {credito.status === "pago" ? "Pago" : "Pendente"}
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                                                        <select
                                                            className="p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 text-sm"
                                                            value={credito.status}
                                                            onChange={(e) => handleUpdateStatus(credito.id, e.target.value)}
                                                        >
                                                            <option value="por pagar">Por Pagar</option>
                                                            <option value="pago">Pago</option>
                                                        </select>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            {/* Paginação */}
                            {totalPaginas > 1 && (
                                <div className="flex justify-center mt-6">
                                    <nav className="inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                                        <button
                                            onClick={() => setPaginaAtual(p => Math.max(1, p - 1))}
                                            disabled={paginaAtual === 1}
                                            className="px-3 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            &larr;
                                        </button>
                                        
                                        {[...Array(totalPaginas)].map((_, index) => (
                                            <button
                                                key={index}
                                                className={`px-4 py-2 border border-gray-300 text-sm font-medium ${
                                                    paginaAtual === index + 1 
                                                        ? "bg-blue-600 text-white border-blue-600" 
                                                        : "bg-white text-gray-700 hover:bg-gray-50"
                                                }`}
                                                onClick={() => setPaginaAtual(index + 1)}
                                            >
                                                {index + 1}
                                            </button>
                                        ))}
                                        
                                        <button
                                            onClick={() => setPaginaAtual(p => Math.min(totalPaginas, p + 1))}
                                            disabled={paginaAtual === totalPaginas}
                                            className="px-3 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            &rarr;
                                        </button>
                                    </nav>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    );
};

export default Credito;