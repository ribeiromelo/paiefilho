import React, { useState, useEffect } from "react";
import Layout from "../components/Layout";
import { jsPDF } from "jspdf";
import "jspdf-autotable";
import API_BASE_URL from "../config";

const Financeiro = () => {
    const [despesas, setDespesas] = useState([]);
    const [descricao, setDescricao] = useState("");
    const [valor, setValor] = useState("");
    const [categoria, setCategoria] = useState("Trabalhadores");
    const [data, setData] = useState("");
    const [paginaAtual, setPaginaAtual] = useState(1);
    const [isLoading, setIsLoading] = useState(false);
    const registrosPorPagina = 20;

    // Buscar despesas da API
    useEffect(() => {
        const fetchDespesas = async () => {
            setIsLoading(true);
            const token = localStorage.getItem("access_token");

            try {
                const response = await fetch(`${API_BASE_URL}/api/financeiro/`, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });

                if (!response.ok) {
                    throw new Error("Erro ao carregar despesas");
                }

                const data = await response.json();
                setDespesas(Array.isArray(data) ? data : []);
            } catch (err) {
                console.error("Erro ao carregar despesas:", err);
                setDespesas([]);
            } finally {
                setIsLoading(false);
            }
        };

        fetchDespesas();
    }, []);

    // Adicionar nova despesa
    const handleAddDespesa = async () => {
        if (!descricao || !valor || !data) {
            alert("Preencha todos os campos obrigatórios!");
            return;
        }

        setIsLoading(true);
        const token = localStorage.getItem("access_token");

        try {
            const response = await fetch(`${API_BASE_URL}/api/financeiro/`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    descricao,
                    valor: parseFloat(valor),
                    categoria,
                    data
                }),
            });

            if (!response.ok) {
                throw new Error(await response.text());
            }

            const novaDespesa = await response.json();
            setDespesas([novaDespesa, ...despesas]);
            setDescricao("");
            setValor("");
            setData("");
        } catch (err) {
            console.error("Erro ao adicionar despesa:", err);
            alert("Erro ao adicionar despesa. Verifique o console.");
        } finally {
            setIsLoading(false);
        }
    };

    // Paginação
    const indiceInicial = (paginaAtual - 1) * registrosPorPagina;
    const despesasPaginadas = despesas.slice(indiceInicial, indiceInicial + registrosPorPagina);
    const totalPaginas = Math.ceil(despesas.length / registrosPorPagina);

    // Exportar PDF
    // Exportar PDF - Versão corrigida igual à da página Feiras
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

        // 1. ADICIONANDO A LOGOMARCA (via URL)
        const logoUrl = 'https://i.ibb.co/pBySDZw/logo.png';
        await addImageFromUrl(doc, logoUrl, 15, 10, 30, 15);

        // 2. CABEÇALHO
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(18);
        doc.setTextColor(40, 53, 147);
        doc.text('Relatório Financeiro', 105, 20, { align: 'center' });

        // 3. TABELA DE DADOS
        doc.autoTable({
            head: [['#', 'Data', 'Descrição', 'Valor', 'Categoria']],
            body: despesasPaginadas.map((despesa, index) => [
                index + 1,
                new Date(despesa.data).toLocaleDateString('pt-BR'),
                despesa.descricao,
                `R$ ${Number(despesa.valor).toFixed(2)}`,
                despesa.categoria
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
        doc.save(`relatorio_financeiro_${new Date().toISOString().slice(0, 10)}.pdf`);
    } catch (error) {
        console.error('Erro ao gerar PDF:', error);
        alert('Erro ao exportar PDF. Verifique o console para detalhes.');
    }
};

// Funções auxiliares (adicionar no mesmo arquivo)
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

    return (
        <Layout>
            <div className="min-h-screen bg-gray-50 p-6">
                <div className="max-w-7xl mx-auto">
                    <h1 className="text-3xl font-bold text-gray-800 mb-8 text-center">Controle Financeiro</h1>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        {/* Formulário de Cadastro */}
                        <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100">
                            <div className="flex items-center mb-6">
                                <div className="bg-red-500 w-2 h-8 rounded-full mr-3"></div>
                                <h2 className="text-xl font-semibold text-gray-700">Nova Despesa</h2>
                            </div>
                            
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Descrição*</label>
                                    <input
                                        type="text"
                                        placeholder="Ex: Combustível para caminhão"
                                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                                        value={descricao}
                                        onChange={(e) => setDescricao(e.target.value)}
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
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Categoria*</label>
                                    <select
                                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                                        value={categoria}
                                        onChange={(e) => setCategoria(e.target.value)}
                                        required
                                    >
                                        <option value="Combustível">Combustível</option>
                                        <option value="Descarregamento">Descarregamento</option>
                                        <option value="Peças">Peças</option>
                                        <option value="Trabalhadores">Trabalhadores</option>
                                        <option value="Serviços">Serviços</option>
                                        <option value="Tecnologia">Tecnologia</option>
                                        <option value="Construção">Construção</option>
                                    </select>
                                </div>
                                
                                <button
                                    onClick={handleAddDespesa}
                                    disabled={isLoading}
                                    className={`w-full py-3 rounded-lg font-medium text-white transition-all duration-300 ${isLoading ? 'bg-blue-400' : 'bg-blue-600 hover:bg-blue-700'} shadow-md hover:shadow-lg flex items-center justify-center`}
                                >
                                    {isLoading ? (
                                        <>
                                            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                            </svg>
                                            Adicionando...
                                        </>
                                    ) : (
                                        <>
                                            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                                            </svg>
                                            Adicionar Despesa
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>

                        {/* Tabela de Despesas */}
                        <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100">
                            <div className="flex justify-between items-center mb-6">
                                <div className="flex items-center">
                                    <div className="bg-green-500 w-2 h-8 rounded-full mr-3"></div>
                                    <h2 className="text-xl font-semibold text-gray-700">Despesas Registradas</h2>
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
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Data</th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Descrição</th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Valor</th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Categoria</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200">
                                        {isLoading ? (
                                            <tr>
                                                <td colSpan="4" className="px-4 py-6 text-center text-gray-500">
                                                    Carregando...
                                                </td>
                                            </tr>
                                        ) : despesasPaginadas.length === 0 ? (
                                            <tr>
                                                <td colSpan="4" className="px-4 py-6 text-center text-gray-500">
                                                    Nenhuma despesa registrada.
                                                </td>
                                            </tr>
                                        ) : (
                                            despesasPaginadas.map((despesa) => (
                                                <tr key={despesa.id} className="hover:bg-gray-50 transition">
                                                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
                                                        {new Date(despesa.data).toLocaleDateString('pt-BR')}
                                                    </td>
                                                    <td className="px-4 py-3 text-sm text-gray-700 max-w-xs truncate">{despesa.descricao}</td>
                                                    <td className="px-4 py-3 whitespace-nowrap text-sm text-red-600 font-medium">
                                                        R$ {parseFloat(despesa.valor).toLocaleString('pt-BR', {minimumFractionDigits: 2})}
                                                    </td>
                                                    <td className="px-4 py-3 whitespace-nowrap">
                                                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                                            despesa.categoria === 'Combustível' ? 'bg-blue-100 text-blue-800' :
                                                            despesa.categoria === 'Trabalhadores' ? 'bg-purple-100 text-purple-800' :
                                                            'bg-gray-100 text-gray-800'
                                                        }`}>
                                                            {despesa.categoria}
                                                        </span>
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

export default Financeiro;