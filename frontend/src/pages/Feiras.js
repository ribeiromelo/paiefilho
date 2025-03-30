import React, { useState, useEffect } from "react";
import Layout from "../components/Layout";
import { jsPDF } from "jspdf";
import API_BASE_URL from "../config";

const Feiras = () => {
    const [feiras, setFeiras] = useState([]);
    const [data, setData] = useState("");
    const [relatorio, setRelatorio] = useState("");
    const [valorFaturado, setValorFaturado] = useState("");
    const [valorFiado, setValorFiado] = useState("");
    const [paginaAtual, setPaginaAtual] = useState(1);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const registrosPorPagina = 20;

    // Exportar para PDF
    const exportarPDF = async () => {
        try {
            if (typeof window.jsPDF === 'undefined') {
                await loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js');
            }
            
            if (typeof window.jspdf !== 'undefined' && typeof window.jspdf.autoTable === 'undefined') {
                await loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.5.28/jspdf.plugin.autotable.min.js');
            }
        
            const { jsPDF } = window.jspdf || window;
            const doc = new jsPDF();
        
            const logoUrl = 'https://i.ibb.co/pBySDZw/logo.png';
            await addImageFromUrl(doc, logoUrl, 15, 10, 30, 15);
        
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(18);
            doc.setTextColor(40, 53, 147);
            doc.text('Relatório de Feiras', 105, 20, { align: 'center' });
        
            doc.autoTable({
                head: [['#', 'Data', 'Faturamento', 'Fiado', 'Relatório']],
                body: feiras.slice(0, 20).map((feira, index) => [
                    index + 1,
                    new Date(feira.data).toLocaleDateString('pt-BR'),
                    `R$ ${Number(feira.valor_faturado).toFixed(2)}`,
                    `R$ ${Number(feira.valor_fiado).toFixed(2)}`,
                    feira.relatorio?.substring(0, 50) + (feira.relatorio?.length > 50 ? '...' : '') || '-'
                ]),
                startY: 35,
                headStyles: {
                    fillColor: [40, 53, 147],
                    textColor: 255,
                    fontStyle: 'bold'
                },
                margin: { top: 40 }
            });
        
            doc.save(`relatorio_feiras_${new Date().toISOString().slice(0, 10)}.pdf`);
        } catch (error) {
            console.error('Erro ao gerar PDF:', error);
            setError('Erro ao exportar PDF. Verifique o console para detalhes.');
        }
    };
      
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

    // Carregar feiras da API
    useEffect(() => {
        const carregarFeiras = async () => {
            setLoading(true);
            setError("");
            const token = localStorage.getItem("access_token");
            
            if (!token) {
                setError("Token de autenticação não encontrado");
                setLoading(false);
                return;
            }

            try {
                const response = await fetch(`${API_BASE_URL}/api/feiras/`, {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    },
                });

                if (!response.ok) {
                    const errorData = await response.json().catch(() => ({}));
                    throw new Error(errorData.message || "Erro ao carregar feiras");
                }

                const data = await response.json();
                setFeiras(data);
            } catch (err) {
                console.error("Erro ao carregar feiras:", err);
                setError(err.message || "Erro ao carregar feiras. Tente novamente mais tarde.");
            } finally {
                setLoading(false);
            }
        };
        carregarFeiras();
    }, []);

    // Adicionar nova feira
    const handleAddFeira = async () => {
        if (!data || !valorFaturado || !valorFiado) {
            setError("Preencha os campos obrigatórios!");
            return;
        }

        setLoading(true);
        setError("");
        const token = localStorage.getItem("access_token");

        if (!token) {
            setError("Token de autenticação não encontrado");
            setLoading(false);
            return;
        }

        try {
            // Formata a data corretamente para o servidor
            const dataObj = new Date(data);
            const dataISO = dataObj.toISOString().split('T')[0];

            const response = await fetch(`${API_BASE_URL}/api/feiras/`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({
                    data: dataISO,
                    relatorio,
                    valor_faturado: parseFloat(valorFaturado),
                    valor_fiado: parseFloat(valorFiado)
                }),
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.message || "Erro ao adicionar feira");
            }

            const novaFeira = await response.json();
            
            // Corrige a data para exibição local
            novaFeira.data = data;
            
            setFeiras(prev => [novaFeira, ...prev]);
            setData("");
            setRelatorio("");
            setValorFaturado("");
            setValorFiado("");
        } catch (err) {
            console.error("Erro ao adicionar feira:", err);
            setError(err.message || "Ocorreu um erro ao adicionar a feira. Por favor, tente novamente.");
        } finally {
            setLoading(false);
        }
    };

    // Paginação
    const indiceInicial = (paginaAtual - 1) * registrosPorPagina;
    const indiceFinal = indiceInicial + registrosPorPagina;
    const feirasPaginadas = feiras.slice(indiceInicial, indiceFinal);
    const totalPaginas = Math.ceil(feiras.length / registrosPorPagina);

    return (
        <Layout>
            <div className="min-h-screen bg-gray-50 p-6">
                <div className="max-w-7xl mx-auto">
                    <h1 className="text-3xl font-bold text-gray-800 mb-8 text-center">Registro de Feiras</h1>

                    {error && (
                        <div className="mb-6 p-4 bg-red-100 border-l-4 border-red-500 text-red-700">
                            <p>{error}</p>
                        </div>
                    )}

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        {/* Formulário de Cadastro */}
                        <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100">
                            <div className="flex items-center mb-6">
                                <div className="bg-blue-500 w-2 h-8 rounded-full mr-3"></div>
                                <h2 className="text-xl font-semibold text-gray-700">Nova Feira</h2>
                            </div>
                            
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Data*</label>
                                    <input
                                        type="date"
                                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                                        value={data}
                                        onChange={(e) => setData(e.target.value)}
                                        required
                                    />
                                </div>
                                
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Relatório</label>
                                    <textarea
                                        placeholder="Descreva os detalhes da feira..."
                                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition min-h-[100px]"
                                        value={relatorio}
                                        onChange={(e) => setRelatorio(e.target.value)}
                                    />
                                </div>
                                
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Faturamento (R$)*</label>
                                        <input
                                            type="number"
                                            placeholder="0.00"
                                            step="0.01"
                                            min="0"
                                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                                            value={valorFaturado}
                                            onChange={(e) => setValorFaturado(e.target.value)}
                                            required
                                        />
                                    </div>
                                    
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Valor Fiado (R$)*</label>
                                        <input
                                            type="number"
                                            placeholder="0.00"
                                            step="0.01"
                                            min="0"
                                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                                            value={valorFiado}
                                            onChange={(e) => setValorFiado(e.target.value)}
                                            required
                                        />
                                    </div>
                                </div>
                                
                                <button
                                    onClick={handleAddFeira}
                                    disabled={loading}
                                    className={`w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition duration-300 font-medium mt-2 shadow-md hover:shadow-lg ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
                                >
                                    {loading ? 'Processando...' : 'Adicionar Feira'}
                                </button>
                            </div>
                        </div>

                        {/* Tabela de Feiras */}
                        <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100">
                            <div className="flex justify-between items-center mb-6">
                                <div className="flex items-center">
                                    <div className="bg-green-500 w-2 h-8 rounded-full mr-3"></div>
                                    <h2 className="text-xl font-semibold text-gray-700">Feiras Registradas</h2>
                                </div>
                                <button
                                    onClick={exportarPDF}
                                    disabled={loading || feiras.length === 0}
                                    className={`flex items-center bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition duration-300 text-sm font-medium shadow hover:shadow-md ${loading || feiras.length === 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10" />
                                    </svg>
                                    Exportar
                                </button>
                            </div>

                            {loading && feiras.length === 0 ? (
                                <div className="flex justify-center items-center h-40">
                                    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
                                </div>
                            ) : (
                                <>
                                    <div className="overflow-x-auto">
                                        <table className="w-full">
                                            <thead className="bg-gray-50">
                                                <tr>
                                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Data</th>
                                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Relatório</th>
                                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Faturamento</th>
                                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fiado</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-gray-200">
                                                {feirasPaginadas.length === 0 ? (
                                                    <tr>
                                                        <td colSpan="4" className="px-4 py-6 text-center text-gray-500">
                                                            {loading ? 'Carregando...' : 'Nenhuma feira registrada ainda.'}
                                                        </td>
                                                    </tr>
                                                ) : (
                                                    feirasPaginadas.map((feira) => (
                                                        <tr key={feira.id} className="hover:bg-gray-50 transition">
                                                            <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">
                                                                {new Date(feira.data).toLocaleDateString('pt-BR')}
                                                            </td>
                                                            <td className="px-4 py-3 text-sm text-gray-700 max-w-xs truncate">{feira.relatorio || '-'}</td>
                                                            <td className="px-4 py-3 whitespace-nowrap text-sm text-green-600 font-medium">
                                                                R$ {parseFloat(feira.valor_faturado).toLocaleString('pt-BR', {minimumFractionDigits: 2})}
                                                            </td>
                                                            <td className="px-4 py-3 whitespace-nowrap text-sm text-red-600 font-medium">
                                                                R$ {parseFloat(feira.valor_fiado).toLocaleString('pt-BR', {minimumFractionDigits: 2})}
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
                                                    disabled={paginaAtual === 1 || loading}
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
                                                        } ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
                                                        onClick={() => !loading && setPaginaAtual(index + 1)}
                                                        disabled={loading}
                                                    >
                                                        {index + 1}
                                                    </button>
                                                ))}
                                                
                                                <button
                                                    onClick={() => setPaginaAtual(p => Math.min(totalPaginas, p + 1))}
                                                    disabled={paginaAtual === totalPaginas || loading}
                                                    className="px-3 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                                >
                                                    &rarr;
                                                </button>
                                            </nav>
                                        </div>
                                    )}
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    );
};

export default Feiras;