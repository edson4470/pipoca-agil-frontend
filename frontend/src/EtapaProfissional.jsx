import { useEffect, useState } from "react";
import "./EtapaProfissional.css";

export default function EtapaProfissional({
  apiUrl,
  usuarioAtual,
  onVoltar,
  onInicio,
  onMeusAgendamentos,
}) {
    
  const [horarios, setHorarios] = useState([]);
  const [selecionado, setSelecionado] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [processando, setProcessando] = useState(false);
  const [reserva, setReserva] = useState(null);
  const [confirmado, setConfirmado] = useState(false);
  const [mensagem, setMensagem] = useState("");

  useEffect(() => {
    const controle = new AbortController();

    function dataLocal(data) {
      return [
        data.getFullYear(),
        String(data.getMonth() + 1).padStart(2, "0"),
        String(data.getDate()).padStart(2, "0"),
      ].join("-");
    }

    const hoje = new Date();
    const fim = new Date(hoje);
    fim.setDate(fim.getDate() + 13);

        async function carregarHorarios() {
      try {
        const especialidades = [
          { codigo: "CLINICO_GERAL", nome: "Clínico Geral" },
          { codigo: "GERIATRA", nome: "Geriatra" },
        ];

        const resultados = await Promise.all(
          especialidades.map(async (especialidade) => { 
            const parametros = new URLSearchParams({
              specialty: especialidade.codigo,
              from: dataLocal(hoje),
              to: dataLocal(fim),
            });

            const resposta = await fetch(
              `${apiUrl}/scheduling/agenda/slots?${parametros}`,
              { signal: controle.signal }
            );

            if (!resposta.ok) {
              throw new Error("Não foi possível buscar os horários.");
            }

            const dados = await resposta.json();

            return Array.isArray(dados)
              ? dados
                  .filter((item) => item.modality === "PRESENCIAL")
                  .map((item) => ({
                    ...item,
                    especialidade: especialidade.nome,
                  }))
              : [];
          })
        );

        setHorarios(resultados.flat());

      } catch (erro) {
        if (erro.name !== "AbortError") {
          setMensagem(erro.message);
        }
      } finally {
        if (!controle.signal.aborted) setCarregando(false);
      }
    }

    carregarHorarios();

    return () => controle.abort();
  }, [apiUrl]);

  const grupos = new Map();

  [...horarios]
    .sort((a, b) =>
      `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`)
    )
    .forEach((horario) => {
      const chave = `${horario.date}-${horario.doctorId}`;

      if (!grupos.has(chave)) {
        grupos.set(chave, {
          data: horario.date,
          medico: horario.doctorName,
          horarios: [],
        });
      }

      grupos.get(chave).horarios.push(horario);
    });

  function formatarData(data) {
    const texto = new Date(`${data}T12:00:00`)
      .toLocaleDateString("pt-BR", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      });

    return texto.charAt(0).toUpperCase() + texto.slice(1);
  }

  async function reservarOuConfirmar() {
  if (!selecionado || processando || confirmado) return;

  if (!usuarioAtual?.patientId) {
    setMensagem("Entre na sua conta para agendar.");
    return;
  }

  setProcessando(true);
  setMensagem("");

  try {
    const paciente = encodeURIComponent(usuarioAtual.patientId);
    const endereco =
      `${apiUrl}/scheduling/agenda/slots/${selecionado.id}`;

    if (!reserva || new Date(reserva.expiresAt) <= new Date()) {
      setReserva(null);

      const resposta = await fetch(
        `${endereco}/hold?patienteId=${paciente}`,
        { method: "POST" }
      );

      if (!resposta.ok) {
        throw new Error("Este horário não está mais disponível.");
      }

      setReserva(await resposta.json());
    }

    const resposta = await fetch(
      `${endereco}/confirmation?patienteId=${paciente}`,
      { method: "POST" }
    );

    if (!resposta.ok) {
      throw new Error("Não foi possível confirmar. Verifique o horário e tente novamente.");
    }

    setConfirmado(true);
    setReserva(null);
    setMensagem("Consulta confirmada com sucesso!");
  } catch (erro) {
    setMensagem(erro.message);
  } finally {
    setProcessando(false);
  }
}

if (confirmado && selecionado) {
  return (
    <section className="etapa-profissional ep-sucesso">
      <article className="ep-sucesso-cartao">
        <div className="ep-sucesso-icone" aria-hidden="true">
          <svg viewBox="0 0 24 24">
            <path
              d="M5 12l5 5L19 7"
              fill="none"
              stroke="currentColor"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <h1>Sua consulta foi agendada com sucesso!</h1>

        <p className="ep-sucesso-subtitulo">
          Você pode acompanhar os detalhes em Meus Agendamentos
        </p>

        <div className="ep-sucesso-detalhes">
          <h2>{selecionado.doctorName}</h2>
          <p>Clínico Geral</p>

          <h3>Unidade Básica de Saúde Central</h3>

          <p className="ep-sucesso-data">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <rect x="3" y="5" width="18" height="16" rx="2" />
              <path d="M7 3v4M17 3v4M3 10h18" />
              <path d="M8 14h1M12 14h1M16 14h1M8 17h1M12 17h1" />
            </svg>

            {new Date(`${selecionado.date}T12:00:00`)
              .toLocaleDateString("pt-BR")}, às{" "}
            {selecionado.time.slice(0, 5)}
          </p>

          <p>
            Endereço<br />
            Rua das Flores, 120, Centro.<br />
            Rio Claro / SP. CEP 13500-000
          </p>
        </div>
      </article>

      <div className="ep-sucesso-botoes">
        <button type="button" onClick={onInicio}>
          Voltar para a tela inicial
        </button>

        <button
          type="button"
          className="ep-sucesso-primario"
          onClick={onMeusAgendamentos}
        >
          Ver meus agendamentos
        </button>
      </div>
    </section>
  );
}

if (selecionado) {
  return (
    <section className="etapa-profissional ep-confirmacao">
      <ol className="ep-passos">
        <li><span className="ep-concluido">✓</span> Local</li>
        <li>
          <span className="ep-concluido">✓</span>
          Profissional com dia e horário
        </li>
        <li aria-current="step">
          <span className="ep-ativo">3</span> Confirmação
        </li>
      </ol>

      <article className="ep-cartao-confirmacao">
        <div className="ep-detalhes-confirmacao">
          <h2>{selecionado.doctorName}</h2>
          <p>Clínico Geral</p>

          <h3>Unidade Básica de Saúde Central</h3>

          <p className="ep-data-confirmacao">
            {new Date(`${selecionado.date}T12:00:00`)
              .toLocaleDateString("pt-BR")}, às{" "}
            {selecionado.time.slice(0, 5)}
          </p>

          <p>
            Endereço<br />
            Rua das Flores, 120, Centro.<br />
            Rio Claro/SP. CEP 13500-000
          </p>
        </div>
      </article>

      <div className="ep-botoes-confirmacao">
        <button
          type="button"
          disabled={processando}
          onClick={() => {
            if (confirmado) {
              onInicio();
              return;
            }

            setSelecionado(null);
            setReserva(null);
            setMensagem("");
          }}
        >
          {confirmado ? "Ir para início" : (
  <>
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M19 12H5M12 19L5 12L12 5" />
    </svg>
    Voltar
  </>
)}
        </button>

        {!confirmado && (
          <button
            type="button"
            disabled={processando}
            onClick={reservarOuConfirmar}
          >
            {processando ? "Processando..." : "Confirmar Agendamento"}
          </button>
        )}
      </div>

      {mensagem && <p role="status">{mensagem}</p>}
    </section>
  );
}
  return (
    <section className="etapa-profissional">
      <nav className="ep-navegacao" aria-label="Navegação">
        <button type="button" onClick={onInicio}>
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M3 10L12 3L21 10V21H3Z" />
    <path d="M9 21V13H15V21" />
  </svg>
  Início
</button>
        <span>›</span>
        <span>Agendar consulta</span>
      </nav>

      <div className="ep-topo">
        <h1>Agendamento Clínico Geral</h1>

        <aside className="ep-ajuda">
          <h2>ⓘ &nbsp; Como funciona?</h2>
          <p>
            Você seleciona o profissional desejado, o dia e o horário
            e confirma o agendamento
          </p>
        </aside>
      </div>

      <ol className="ep-passos">
        <li><span className="ep-concluido">✓</span> Local</li>
        <li aria-current="step">
          <span className="ep-ativo">2</span>
          Profissional com dia e horário
        </li>
        <li><span>3</span> Confirmação</li>
      </ol>

      {carregando && <p>Carregando horários...</p>}

      {!carregando && grupos.size === 0 && !mensagem && (
        <p>Nenhum horário presencial disponível nos próximos 14 dias.</p>
      )}

      <div className="ep-lista">
        {Array.from(grupos.entries()).map(([chave, grupo]) => (
          <article className="ep-cartao" key={chave}>
            <p>{formatarData(grupo.data)}</p>
            <h2>{grupo.medico}</h2>

            <div className="ep-horarios">
              {grupo.horarios.map((horario) => (
                <button
                  key={horario.id}
                  type="button"
                  aria-pressed={selecionado?.id === horario.id}
                  disabled={processando || Boolean(reserva) || confirmado}
                  onClick={() => {
                    setSelecionado(horario);
                    setMensagem("");
                  }}
                >
                  {horario.time.slice(0, 5)}
                </button>
              ))}
            </div>
          </article>
        ))}
      </div>

      {mensagem && <p role="status">{mensagem}</p>}

      <div className="ep-rodape">
        <button type="button" onClick={onVoltar} disabled={processando}>
          <svg
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  strokeWidth="2.2"
  strokeLinecap="round"
  strokeLinejoin="round"
  aria-hidden="true"
>
  <path d="M19 12H5M12 19L5 12L12 5" />
</svg>
Voltar
        </button>
      </div>
    </section>
  );
}