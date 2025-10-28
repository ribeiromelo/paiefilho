import React, { useState } from "react";
import Layout from "../components/Layout";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const NotaAvulsa = () => {
  const [cliente, setCliente] = useState("");
  const [produto, setProduto] = useState("");
  const [quantidade, setQuantidade] = useState("");
  const [valor, setValor] = useState("");
  const [pagamento, setPagamento] = useState("Dinheiro");
  const [observacoes, setObservacoes] = useState("");
  const [produtos, setProdutos] = useState([]);

  const addProduto = () => {
    if (!produto || !quantidade || !valor) {
      alert("Preencha todos os campos do produto");
      return;
    }
    const novoProduto = {
      nome: produto,
      qtd: parseFloat(quantidade),
      valor: parseFloat(valor),
      total: parseFloat(quantidade) * parseFloat(valor),
    };
    setProdutos([...produtos, novoProduto]);
    setProduto("");
    setQuantidade("");
    setValor("");
  };

  const removerProduto = (index) => {
    const novos = [...produtos];
    novos.splice(index, 1);
    setProdutos(novos);
  };

  const gerarPDF = async (e) => {
    e.preventDefault();
    if (!cliente || produtos.length === 0) {
      alert("Informe o cliente e ao menos um produto");
      return;
    }

    const dataHoje = new Date().toLocaleDateString("pt-BR");
    const rows = produtos.map(p => [p.nome, p.qtd, `R$ ${p.valor.toFixed(2)}`, `R$ ${p.total.toFixed(2)}`]);

    const logo = new Image();
    logo.src = 'https://i.ibb.co/BK6Fhsh3/logopaiefilho.png';
    await new Promise(resolve => { logo.onload = resolve });

    const doc = new jsPDF('p', 'mm', 'a4');
    const produtosPorNota = 6;

    const gerarNota = (inicioY, subset) => {
      const margemX = 2, largura = 206, altura = 140, margemInterna = 8;
      doc.setFillColor(248, 248, 248);
      doc.rect(margemX, inicioY, largura, altura, 'F');
      doc.roundedRect(margemX, inicioY, largura, altura, 5, 5, 'S');

      const headerY = inicioY + margemInterna;
      doc.addImage(logo, 'PNG', margemX + 5, headerY + 2, 18, 18);
      doc.setFontSize(14).setFont(undefined, 'bold').text('Armazém Pai & Filho', margemX + 28, headerY + 8);
      doc.setFontSize(11).setFont(undefined, 'normal')
        .text('Guaraciaba do Norte - CE', margemX + 28, headerY + 14)
        .text('Cliente:', margemX + 135, headerY + 8)
        .text('Data:', margemX + 135, headerY + 14);
      doc.setFont(undefined, 'bold')
        .text(cliente, margemX + 155, headerY + 8)
        .text(dataHoje, margemX + 155, headerY + 14);

      const tabelaY = headerY + 22;

      autoTable(doc, {
        head: [['Produto', 'Qtd', 'Valor Unit.', 'Total']],
        body: subset,
        startY: tabelaY,
        margin: { left: margemX + 5, right: margemX + 5 },
        styles: { fontSize: 10, halign: 'center', cellPadding: 2 },
        headStyles: { fillColor: [30, 64, 175] },
        tableWidth: 'auto',
      });

      const totalNota = subset.reduce((acc, row) => acc + parseFloat(row[3].replace('R$', '').replace(',', '.')), 0);
      const footerY = inicioY + altura - 15;
      doc.setFontSize(11).setFont(undefined, 'normal').text('Forma de Pagamento:', margemX + 5, footerY + 5);
      doc.setFont(undefined, 'bold').text(pagamento, margemX + 55, footerY + 5);
      doc.setFont(undefined, 'normal').text('Total:', margemX + largura - 35, footerY + 5, { align: 'right' });
      doc.setFont(undefined, 'bold').text(`R$ ${totalNota.toFixed(2)}`, margemX + largura - 5, footerY + 5, { align: 'right' });
      if (observacoes) doc.setFontSize(10).setFont(undefined, 'normal').text(`Obs: ${observacoes}`, margemX + 5, footerY + 11);
    };

    for (let i = 0; i < rows.length; i += produtosPorNota) {
      const subset = rows.slice(i, i + produtosPorNota);
      const notaIndex = Math.floor(i / produtosPorNota);
      const posicaoY = notaIndex % 2 === 0 ? 5 : 148;
      if (i > 0 && notaIndex % 2 === 0) doc.addPage();
      gerarNota(posicaoY, subset);
    }

    doc.save(`nota-${cliente}.pdf`);
  };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto bg-white p-6 rounded-xl shadow mt-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-blue-800">Nota Avulsa - Armazém Pai & Filho</h1>
        </div>
        <form onSubmit={gerarPDF} className="space-y-4">
          <div>
            <label className="block font-medium">Cliente</label>
            <input type="text" value={cliente} onChange={e => setCliente(e.target.value)} className="w-full p-2 border rounded" required />
          </div>
          <div className="grid grid-cols-4 gap-2 items-end">
            <div className="col-span-2">
              <label className="block font-medium">Produto</label>
              <input type="text" value={produto} onChange={e => setProduto(e.target.value)} className="w-full p-2 border rounded" />
            </div>
            <div>
              <label className="block font-medium">Qtd</label>
              <input type="number" value={quantidade} onChange={e => setQuantidade(e.target.value)} className="w-full p-2 border rounded" />
            </div>
            <div>
              <label className="block font-medium">Valor Unitário</label>
              <input type="number" step="0.01" value={valor} onChange={e => setValor(e.target.value)} className="w-full p-2 border rounded" />
            </div>
          </div>
          <button type="button" onClick={addProduto} className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">+ Adicionar Produto</button>

          <table className="w-full mt-4 border text-sm">
            <thead className="bg-gray-200">
              <tr>
                <th className="border p-2">Produto</th>
                <th className="border p-2">Qtd</th>
                <th className="border p-2">Valor Unitário</th>
                <th className="border p-2">Total</th>
                <th className="border p-2">Ação</th>
              </tr>
            </thead>
            <tbody>
              {produtos.map((p, i) => (
                <tr key={i}>
                  <td className="border p-2">{p.nome}</td>
                  <td className="border p-2 text-center">{p.qtd}</td>
                  <td className="border p-2 text-right">R$ {p.valor.toFixed(2)}</td>
                  <td className="border p-2 text-right">R$ {p.total.toFixed(2)}</td>
                  <td className="border p-2 text-center">
                    <button type="button" onClick={() => removerProduto(i)} className="text-red-600">Remover</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div>
            <label className="block font-medium">Forma de Pagamento</label>
            <select value={pagamento} onChange={e => setPagamento(e.target.value)} className="w-full p-2 border rounded">
              <option>Dinheiro</option>
              <option>Pix</option>
              <option>Cheque</option>
              <option>Fiado</option>
            </select>
          </div>
          <div>
            <label className="block font-medium">Observações</label>
            <textarea value={observacoes} onChange={e => setObservacoes(e.target.value)} className="w-full p-2 border rounded"></textarea>
          </div>
          <button type="submit" className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700">Gerar PDF</button>
        </form>
      </div>
    </Layout>
  );
};

export default NotaAvulsa;
