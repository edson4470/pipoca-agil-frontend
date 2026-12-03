import { useEffect, useState } from "react";
import "./App.css";

const API_BASE_URL = (import.meta.env.VITE_API_URL || "/api").replace(/\/+$/, "");

const especialidadesDisponiveis = [
  { codigo: "GERIATRA", nome: "Geriatria" },
];

const atalhosInicio = [
  { id: "agendar", titulo: "Agendar", segundaLinha: "Consulta", icone: "calendario" },
  { id: "consultas", titulo: "Minhas", segundaLinha: "Consultas", icone: "consultas" },
  { id: "profissionais", titulo: "Meus", segundaLinha: "Profissionais", icone: "profissionais" },
  { id: "suporte", titulo: "Ajuda e", segundaLinha: "Suporte", icone: "ajuda" },
];

function formatarCPF(valor) {
  const numeros = valor.replace(/\D/g, "").slice(0, 11);

  return numeros
    .replace(/^(\d{3})(\d)/, "$1.$2")
    .replace(/^(\d{3})\.(\d{3})(\d)/, "$1.$2.$3")
    .replace(/\.(\d{3})(\d)/, ".$1-$2");
}

function validarCPF(valor) {
  return valor.replace(/\D/g, "").length === 11;
}

function formatarTelefone(valor) {
  const numeros = valor.replace(/\D/g, "").slice(0, 11);

  if (numeros.length <= 2) {
    return numeros.length ? `(${numeros}` : "";
  }

  const ddd = numeros.slice(0, 2);
  const restante = numeros.slice(2);

  if (restante.length <= 4) {
    return `(${ddd}) ${restante}`;
  }

  const tamanhoInicial = numeros.length === 11 ? 5 : 4;

  return (
    `(${ddd}) ` +
    restante.slice(0, tamanhoInicial) +
    "-" +
    restante.slice(tamanhoInicial)
  );
}

function validarEmail(valor) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor.trim());
}

function validarCelular(valor) {
  const numeros = valor.replace(/\D/g, "");
  return /^\d{2}9\d{8}$/.test(numeros);
}

function obterDataLocal() {
  const hoje = new Date();
  const ano = hoje.getFullYear();
  const mes = String(hoje.getMonth() + 1).padStart(2, "0");
  const dia = String(hoje.getDate()).padStart(2, "0");

  return `${ano}-${mes}-${dia}`;
}

function obterDataLocalComDeslocamento(dias) {
  const data = new Date();
  data.setHours(12, 0, 0, 0);
  data.setDate(data.getDate() + dias);
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, "0");
  const dia = String(data.getDate()).padStart(2, "0");

  return `${ano}-${mes}-${dia}`;
}

function formatarDataCompleta(data) {
  if (!data) {
    return "";
  }

  const dataLocal = new Date(`${data}T12:00:00`);
  const texto = new Intl.DateTimeFormat("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(dataLocal);

  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

const unidadeAtendimento = {
  nome: "Unidade Básica de Saúde Central",
  endereco: "Rua das Flores, 120, Centro.",
  cidadeCep: "Rio Claro / SP. CEP 13500-000",
};

function validarSenha(valor) {
  return /^\d+$/.test(valor);
}

function validarUsuarioLogin(valor) {
  const texto = valor.trim();

  if (!texto) {
    return false;
  }

  if (validarEmail(texto)) {
    return true;
  }

  const numeros = texto.replace(/\D/g, "");
  return validarCPF(numeros) || validarCelular(numeros);
}

function formatarDataExibicao(data) {
  if (!data) {
    return "";
  }

  const [ano, mes, dia] = data.split("-");
  return `${dia}/${mes}/${ano}`;
}

function IconeAtalho({ tipo }) {
  const propriedades = {
    width: 22,
    height: 22,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.6,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
  };

  if (tipo === "calendario") {
    return (
      <svg {...propriedades}>
        <rect x="3.5" y="5" width="17" height="15.5" rx="2" />
        <path d="M7.5 3.5v3M16.5 3.5v3M3.5 9h17M12 12v5M9.5 14.5h5" />
      </svg>
    );
  }

  if (tipo === "consultas") {
    return (
      <svg {...propriedades}>
        <rect x="4" y="6.5" width="16" height="14" rx="2" />
        <path d="M8 6.5V4h8v2.5M9 11h6M9 14.5h6M9 18h3" />
      </svg>
    );
  }

  if (tipo === "profissionais") {
    return (
      <svg {...propriedades}>
        <circle cx="9" cy="8" r="3" />
        <path d="M3.5 19c0-3 2.4-5 5.5-5s5.5 2 5.5 5M18 8v6M15 11h6" />
      </svg>
    );
  }

  return (
    <svg {...propriedades}>
      <circle cx="12" cy="12" r="9" />
      <path d="M9.7 9a2.4 2.4 0 1 1 4.2 1.6c-1.1 1.1-1.9 1.4-1.9 3M12 17.5h.01" />
    </svg>
  );
}

function App() {
  const [telaAtual, setTelaAtual] = useState("login");
  const [etapaCadastro, setEtapaCadastro] = useState(1);
  const [etapaAgendamento, setEtapaAgendamento] = useState(1);

  const [mensagem, setMensagem] = useState("");
  const [mensagemInicio, setMensagemInicio] = useState("");

  const [identificador, setIdentificador] = useState("");
  const [senhaLogin, setSenhaLogin] = useState("");
  const [usuarioAtual, setUsuarioAtual] = useState(null);
  const [identificadorTocado, setIdentificadorTocado] = useState(false);
  const [mostrarSenha, setMostrarSenha] = useState(false);

  const [tamanhoFonte, setTamanhoFonte] = useState(16);
  const [altoContraste, setAltoContraste] = useState(false);

  const [dadosCadastro, setDadosCadastro] = useState({
    nome: "",
    cpf: "",
    celular: "",
    senha: "",
  });

  const [camposTocados, setCamposTocados] = useState({});
  const [mostrarSenhaCadastro, setMostrarSenhaCadastro] = useState(false);

  const [agendamento, setAgendamento] = useState({
    especialidade: "GERIATRA",
    profissional: "",
    modalidade: "Presencial",
    data: "",
    horario: "",
    slotId: "",
  });

  const [mensagemAgendamento, setMensagemAgendamento] = useState("");
  const [slotsDisponiveis, setSlotsDisponiveis] = useState([]);
  const [carregandoSlots, setCarregandoSlots] = useState(false);
  const [processandoAgendamento, setProcessandoAgendamento] = useState(false);
  const [reservaAtiva, setReservaAtiva] = useState(null);
  const [agendamentoConfirmado, setAgendamentoConfirmado] = useState(false);

  const identificadorInvalido =
    identificadorTocado && !validarUsuarioLogin(identificador);

  const modalidadeApi = agendamento.modalidade.toUpperCase();

  const slotSelecionado = slotsDisponiveis.find(
    (slot) => String(slot.id) === String(agendamento.slotId)
  );

  const horariosAgrupados = Object.values(
    slotsDisponiveis.reduce((grupos, slot) => {
      if (slot.modality !== modalidadeApi) {
        return grupos;
      }

      const data =
        slot.date || slot.agendaDate || slot.slotDate || slot.day || "";
      const chave = `${data}-${slot.doctorId}`;

      if (!grupos[chave]) {
        grupos[chave] = {
          data,
          doctorId: slot.doctorId,
          doctorName: slot.doctorName,
          slots: [],
        };
      }

      grupos[chave].slots.push(slot);
      return grupos;
    }, {})
  ).sort((primeiro, segundo) => primeiro.data.localeCompare(segundo.data));

  useEffect(() => {
    if (telaAtual !== "agendamento") {
      setSlotsDisponiveis([]);
      return undefined;
    }

    if (etapaAgendamento !== 2) {
      return undefined;
    }

    let ignorarResposta = false;

    async function buscarHorarios() {
      setCarregandoSlots(true);
      setMensagemAgendamento("");

      const parametros = new URLSearchParams({
        specialty: agendamento.especialidade,
        from: obterDataLocal(),
        to: obterDataLocalComDeslocamento(30),
      });

      try {
        const resposta = await fetch(
          `${API_BASE_URL}/scheduling/agenda/slots?${parametros.toString()}`
        );
        const dados = await resposta.json().catch(() => []);

        if (!resposta.ok) {
          throw new Error(
            dados.message || "Não foi possível buscar horários disponíveis."
          );
        }

        if (!ignorarResposta) {
          setSlotsDisponiveis(Array.isArray(dados) ? dados : []);
          setAgendamento((atual) => ({
            ...atual,
            profissional: "",
            data: "",
            horario: "",
            slotId: "",
          }));
        }
      } catch (erro) {
        if (!ignorarResposta) {
          setSlotsDisponiveis([]);
          setMensagemAgendamento(
            erro.message || "Não foi possível conectar ao servidor."
          );
        }
      } finally {
        if (!ignorarResposta) {
          setCarregandoSlots(false);
        }
      }
    }

    buscarHorarios();

    return () => {
      ignorarResposta = true;
    };
  }, [telaAtual, etapaAgendamento, agendamento.especialidade, modalidadeApi]);

  function alterarIdentificador(evento) {
    setIdentificador(formatarCPF(evento.target.value));
    setMensagem("");
  }

  async function entrar(evento) {
    evento.preventDefault();
    setIdentificadorTocado(true);

    if (!validarUsuarioLogin(identificador)) {
      setMensagem("Confira seus dados para continuar.");
      return;
    }

    if (!senhaLogin.trim()) {
      setMensagem("Digite sua senha para continuar.");
      return;
    }

    setMensagem("");

    try {
      const resposta = await fetch(`${API_BASE_URL}/user/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          identificador: identificador.replace(/\D/g, ""),
          password: senhaLogin,
        }),
      });

      const dados = await resposta.json().catch(() => ({}));

      if (!resposta.ok) {
        setMensagem(
          dados.message || "E-mail, CPF, telefone ou senha inválidos."
        );
        return;
      }

      setUsuarioAtual(dados);
      setTelaAtual("inicio");
      setMensagemInicio("");
    } catch {
      setMensagem(
        "Não foi possível conectar ao servidor. Confira se o backend está rodando."
      );
    }
  }

  function abrirInicio() {
    setTelaAtual("inicio");
    setMensagem("");
    setMensagemInicio("");
  }

  function abrirCadastro() {
    setTelaAtual("cadastro");
    setEtapaCadastro(1);
    setMensagem("");
  }

  function voltarParaLogin() {
    setTelaAtual("login");
    setEtapaCadastro(1);
    setMensagemAgendamento("");
    setMensagemInicio("");
  }

  function abrirAgendamento() {
    setTelaAtual("agendamento");
    setEtapaAgendamento(1);
    setAgendamentoConfirmado(false);
    setReservaAtiva(null);
    setSlotsDisponiveis([]);
    setMensagemAgendamento("");
    setMensagemInicio("");
  }

  function voltarParaInicio() {
    setTelaAtual("inicio");
    setMensagemAgendamento("");
    setMensagemInicio("");
  }

  function abrirAtalho(id) {
    if (id === "agendar") {
      abrirAgendamento();
      return;
    }

    const mensagens = {
      consultas:
        "A tela Minhas Consultas será conectada ao sistema na próxima etapa.",
      profissionais:
        "A tela Meus Profissionais será conectada ao sistema na próxima etapa.",
      suporte: "A área Ajuda e Suporte será criada na próxima etapa.",
    };

    setMensagemInicio(mensagens[id]);
  }

  function atualizarCadastro(evento) {
    const { name, value } = evento.target;
    let novoValor = value;

    if (name === "cpf") {
      novoValor = formatarCPF(value);
    }

    if (name === "celular") {
      novoValor = formatarTelefone(value);
    }

    if (name === "senha") {
      novoValor = value.replace(/\D/g, "");
    }

    setDadosCadastro((dadosAtuais) => ({
      ...dadosAtuais,
      [name]: novoValor,
    }));
  }

  function marcarCampoTocado(campo) {
    setCamposTocados((atuais) => ({
      ...atuais,
      [campo]: true,
    }));
  }

  function obterErroCadastro(campo) {
    if (!camposTocados[campo]) {
      return "";
    }

    if (campo === "nome" && !dadosCadastro.nome.trim()) {
      return "Informe seu nome completo.";
    }

    if (campo === "cpf") {
      const numeros = dadosCadastro.cpf.replace(/\D/g, "");

      if (numeros.length !== 11) {
        return "Digite os 11 números do CPF.";
      }
    }

    if (campo === "celular") {
      const numeros = dadosCadastro.celular.replace(/\D/g, "");

      if (numeros.length < 11) {
        return "Telefone incompleto. Digite DDD e número.";
      }

      if (!validarCelular(dadosCadastro.celular)) {
        return "Informe um telefone válido com DDD.";
      }
    }

    if (campo === "senha" && !validarSenha(dadosCadastro.senha)) {
      return "A senha deve conter somente números.";
    }

    return "";
  }

  function continuarCadastro(evento) {
    evento.preventDefault();

    setCamposTocados((atuais) => ({
      ...atuais,
      nome: true,
      cpf: true,
      celular: true,
      senha: true,
    }));

    const cpfNumeros = dadosCadastro.cpf.replace(/\D/g, "");
    const dadosValidos =
      Boolean(dadosCadastro.nome.trim()) &&
      cpfNumeros.length === 11 &&
      validarCelular(dadosCadastro.celular) &&
      validarSenha(dadosCadastro.senha);

    if (dadosValidos) {
      setEtapaCadastro(2);
    }
  }

  function selecionarHorario(slot) {
    setAgendamento((atual) => ({
      ...atual,
      data: slot.date || slot.agendaDate || slot.slotDate || slot.day || "",
      profissional: slot.doctorId,
      horario: slot.time.slice(0, 5),
      slotId: String(slot.id),
    }));
    setReservaAtiva(null);
    setAgendamentoConfirmado(false);
    setMensagemAgendamento("");
  }

  async function confirmarAgendamento(evento) {
    evento.preventDefault();

    if (!usuarioAtual?.patientId) {
      setMensagemAgendamento("Entre na sua conta para reservar um horário.");
      return;
    }

    if (!slotSelecionado) {
      setMensagemAgendamento("Selecione um horário disponível para continuar.");
      return;
    }

    if (agendamentoConfirmado) {
      return;
    }

    const pacienteId = encodeURIComponent(usuarioAtual.patientId);
    const baseUrl =
      `${API_BASE_URL}/scheduling/agenda/slots/${slotSelecionado.id}`;

    let confirmacaoEmAndamento = false;
    setProcessandoAgendamento(true);

    try {
      if (!reservaAtiva) {
        const resposta = await fetch(
          `${baseUrl}/hold?patienteId=${pacienteId}`,
          {
            method: "POST",
            headers: { Accept: "application/json" },
          }
        );

        const texto = await resposta.text();
        let dados = {};

        if (texto) {
          try {
            dados = JSON.parse(texto);
          } catch {
            dados = {};
          }
        }

        if (!resposta.ok) {
          throw new Error(
            dados.message || "Este horário não está mais disponível."
          );
        }

        setReservaAtiva(dados);
      }

      confirmacaoEmAndamento = true;

      const resposta = await fetch(
        `${baseUrl}/confirmation?patienteId=${pacienteId}`,
        {
          method: "POST",
          headers: { Accept: "application/json" },
        }
      );

      const texto = await resposta.text();
      let dados = {};

      if (texto) {
        try {
          dados = JSON.parse(texto);
        } catch {
          dados = {};
        }
      }

      if (!resposta.ok) {
        throw new Error(
          dados.message ||
            "A reserva expirou ou não pôde ser confirmada. Tente reservar novamente."
        );
      }

      setAgendamentoConfirmado(true);
      setReservaAtiva(null);
      setEtapaAgendamento(3);
      setMensagemAgendamento("Consulta confirmada com sucesso.");
    } catch (erro) {
      if (confirmacaoEmAndamento) {
        setReservaAtiva(null);
      }

      setMensagemAgendamento(
        erro.message || "Falha ao processar o agendamento."
      );
    } finally {
      setProcessandoAgendamento(false);
    }
  }

  function aumentarFonte() {
    setTamanhoFonte((anterior) => Math.min(anterior + 1, 20));
  }

  function diminuirFonte() {
    setTamanhoFonte((anterior) => Math.max(anterior - 1, 14));
  }

  return (
    <div
      className={`pagina-login ${altoContraste ? "alto-contraste" : ""}`}
      style={{ fontSize: `${tamanhoFonte}px` }}
    >
      <header
        className={`cabecalho ${
          telaAtual === "inicio" ? "cabecalho-inicio" : ""
        } ${telaAtual === "agendamento" ? "cabecalho-agendamento" : ""
        }`}
      >
        <div className="logo" aria-label="Agenda Fácil">
          <svg
            className="icone-logo-agenda"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M20.8 8.8c0 5.5-8.8 11-8.8 11S3.2 14.3 3.2 8.8a4.6 4.6 0 0 1 8-3.1 4.6 4.6 0 0 1 8 3.1Z" />
          </svg>
          <span>Agenda Fácil</span>
        </div>

        <div
          className="controles-acessibilidade"
          role="group"
          aria-label="Controles de acessibilidade"
        >
          <span className="grupo-acessibilidade">
            <svg
              className="icone-acessibilidade"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="9" />
              <circle
                cx="12"
                cy="7.5"
                r="1.2"
                fill="currentColor"
                stroke="none"
              />
              <path d="M8 10.5h8M12 10.5v5.5m0 0-3 3m3-3 3 3" />
            </svg>
            <span className="rotulo-acessibilidade">Acessibilidade</span>
          </span>

          <button
            type="button"
            className="botao-acessibilidade"
            onClick={diminuirFonte}
            disabled={tamanhoFonte <= 14}
            aria-label="Diminuir tamanho das letras"
          >
            A−
          </button>

          <button
            type="button"
            className="botao-acessibilidade"
            onClick={aumentarFonte}
            disabled={tamanhoFonte >= 20}
            aria-label="Aumentar tamanho das letras"
          >
            A+
          </button>

          <button
            type="button"
            className="botao-acessibilidade botao-contraste"
            onClick={() => setAltoContraste((anterior) => !anterior)}
            aria-pressed={altoContraste}
          >
            ◐ Alto contraste
          </button>
        </div>

        {(telaAtual === "inicio" || telaAtual === "agendamento" ||
          (telaAtual === "cadastro" && etapaCadastro === 2)) && (
          <div className="acoes-cabecalho-inicio">
            <button
              type="button"
              className="botao-notificacao"
              aria-label="Notificações"
              onClick={() => {
                if (telaAtual === "inicio") {
                  setMensagemInicio("Você não tem notificações novas.");
                }
              }}
            >
              ♧
            </button>

            {(telaAtual === "inicio" || telaAtual === "agendamento") && (
              <button
                type="button"
                className="botao-perfil-inicio"
                onClick={() =>
                  setMensagemInicio("O perfil do usuário será conectado ao sistema.")
                }
              >
                <span className="icone-perfil-inicio" aria-hidden="true">
                  ◉
                </span>
                <span>Olá, {usuarioAtual?.userName || "Rosana"}</span>
                <span aria-hidden="true">⌄</span>
              </button>
            )}
          </div>
        )}
      </header>

      {telaAtual === "inicio" ? (
        <main className="pagina-inicio">
          <nav className="caminho-inicio" aria-label="Navegação">
            <span aria-hidden="true">⌂</span>
            <span>Início</span>
          </nav>

          <img
            className="banner-inclusao-digital"
            src="/imagens/banner-inclusao-digital.jpeg"
            alt="Vamos falar sobre inclusão digital na terceira idade? Hoje, às 18h, em nosso podcast. Não perca!"
          />

          <section className="atalhos-inicio" aria-labelledby="titulo-atalhos">
            <h1 id="titulo-atalhos">Para Você</h1>

            <div className="grade-atalhos">
              {atalhosInicio.map((atalho) => (
                <button
                  key={atalho.id}
                  type="button"
                  className="cartao-atalho"
                  onClick={() => abrirAtalho(atalho.id)}
                >
                  <IconeAtalho tipo={atalho.icone} />
                  <span>
                    {atalho.titulo}
                    <br />
                    {atalho.segundaLinha}
                  </span>
                </button>
              ))}
            </div>

            {mensagemInicio && (
              <p className="mensagem-inicio" role="status" aria-live="polite">
                {mensagemInicio}
              </p>
            )}
          </section>
        </main>
      ) : telaAtual === "agendamento" ? (
        agendamentoConfirmado ? (
          <main className="conteudo-agendamento fluxo-agendamento">
            <section className="sucesso-agendamento" aria-labelledby="titulo-sucesso-agendamento">
              <svg
                className="icone-sucesso-agendamento"
                viewBox="0 0 64 64"
                fill="none"
                aria-hidden="true"
              >
                <circle cx="32" cy="32" r="27" fill="currentColor" />
                <path
                  d="m19 32 9 9 18-21"
                  stroke="#ffffff"
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>

              <h1 id="titulo-sucesso-agendamento">
                Sua consulta foi agendada com sucesso!
              </h1>
              <p className="texto-sucesso-agendamento">
                Você pode acompanhar os detalhes em Meus Agendamentos
              </p>

              <div className="detalhes-consulta sucesso-detalhes-consulta">
                <div className="detalhe-profissional-agendamento">
                  <strong>{slotSelecionado?.doctorName}</strong>
                  <span>Clínico Geral</span>
                </div>
                <strong>{unidadeAtendimento.nome}</strong>
                <div className="detalhe-data-agendamento">
                  <span aria-hidden="true">▦</span>
                  <span>
                    {formatarDataExibicao(agendamento.data)}, às {agendamento.horario}
                  </span>
                </div>
                <div className="endereco-agendamento">
                  <span>Endereço</span>
                  <span>{unidadeAtendimento.endereco}</span>
                  <span>{unidadeAtendimento.cidadeCep}</span>
                </div>
              </div>

              <div className="acoes-sucesso-agendamento">
                <button
                  type="button"
                  className="botao-secundario-agendamento"
                  onClick={voltarParaInicio}
                >
                  Voltar para a tela inicial
                </button>
                <button
                  type="button"
                  className="botao-primario-agendamento"
                  onClick={() => {
                    setTelaAtual("inicio");
                    setMensagemInicio(
                      "A tela Meus Agendamentos será conectada ao sistema na próxima etapa."
                    );
                  }}
                >
                  Ver meus agendamentos
                </button>
              </div>
            </section>
          </main>
        ) : (
          <main className="conteudo-agendamento fluxo-agendamento">
            <nav className="caminho-cadastro caminho-agendamento" aria-label="Navegação">
              <button type="button" onClick={voltarParaInicio}>
                Início
              </button>
              <span aria-hidden="true">›</span>
              <span>Agendar consulta</span>
            </nav>

            {etapaAgendamento === 1 && (
              <div className="cabecalho-etapa-agendamento">
                <h1>Agendar Consulta</h1>
                <p>Siga os passos para marcar sua consulta com o Clínico Geral</p>
              </div>
            )}

            {etapaAgendamento === 2 && (
              <div className="cabecalho-etapa-agendamento cabecalho-lista-horarios">
                <div>
                  <h1>Agendamento Clínico Geral</h1>
                </div>
                <aside className="info-como-funciona-agendamento">
                  <h2><span aria-hidden="true">ⓘ</span> Como funciona?</h2>
                  <p>Você seleciona o profissional desejado, o dia e o horário e confirma o agendamento</p>
                </aside>
              </div>
            )}

            <div className="passos-agendamento" aria-label="Etapas do agendamento">
              <div className={`passo-agendamento ${etapaAgendamento > 1 ? "passo-concluido" : "passo-atual"}`}>
                <span className="marcador-passo-agendamento">{etapaAgendamento > 1 ? "✓" : "1"}</span>
                <span>Local</span>
              </div>
              <div className={`passo-agendamento ${etapaAgendamento === 2 ? "passo-atual" : etapaAgendamento > 2 ? "passo-concluido" : ""}`}>
                <span className="marcador-passo-agendamento">{etapaAgendamento > 2 ? "✓" : "2"}</span>
                <span>Profissional com dia e horário</span>
              </div>
              <div className={`passo-agendamento ${etapaAgendamento === 3 ? "passo-atual" : ""}`}>
                <span className="marcador-passo-agendamento">3</span>
                <span>Confirmação</span>
              </div>
            </div>

            {etapaAgendamento === 1 && (
              <section className="selecao-local-agendamento">
                <p>Selecione a unidade abaixo (em breve teremos mais locais para melhor atendê-lo)</p>
                <button
                  type="button"
                  className="cartao-local-agendamento"
                  onClick={() => {
                    setEtapaAgendamento(2);
                    setMensagemAgendamento("");
                  }}
                >
                  <span>Unidade de Atendimento</span>
                  <strong>{unidadeAtendimento.nome}</strong>
                  <span>{unidadeAtendimento.endereco}</span>
                  <span>{unidadeAtendimento.cidadeCep}</span>
                </button>
                <button
                  type="button"
                  className="botao-secundario-agendamento voltar-local-agendamento"
                  onClick={voltarParaInicio}
                >
                  ← Voltar
                </button>
              </section>
            )}

            {etapaAgendamento === 2 && (
              <section className="lista-horarios-agendamento" aria-label="Horários disponíveis">
                {carregandoSlots && (
                  <p className="estado-horarios-agendamento" role="status">
                    Buscando profissionais e horários disponíveis...
                  </p>
                )}

                {!carregandoSlots && horariosAgrupados.length > 0 && (
                  <div className="grupos-horarios-agendamento">
                    {horariosAgrupados.map((grupo) => (
                      <article
                        className="cartao-horarios-agendamento"
                        key={`${grupo.data}-${grupo.doctorId}`}
                      >
                        <p className="data-grupo-horarios">
                          {formatarDataCompleta(grupo.data)}
                        </p>
                        <h2>{grupo.doctorName}</h2>
                        <div className="opcoes-horarios-agendamento">
                          {grupo.slots
                            .filter((slot) => slot.modality === modalidadeApi)
                            .sort((a, b) => a.time.localeCompare(b.time))
                            .map((slot) => (
                              <button
                                key={slot.id}
                                type="button"
                                className={
                                  String(agendamento.slotId) === String(slot.id)
                                    ? "horario-agendamento-selecionado"
                                    : ""
                                }
                                onClick={() => selecionarHorario(slot)}
                                aria-pressed={
                                  String(agendamento.slotId) === String(slot.id)
                                }
                              >
                                {slot.time.slice(0, 5)}
                              </button>
                            ))}
                        </div>
                      </article>
                    ))}
                  </div>
                )}

                {!carregandoSlots && !horariosAgrupados.length && (
                  <p className="estado-horarios-agendamento" role="status">
                    {mensagemAgendamento || "Não há horários disponíveis no momento."}
                  </p>
                )}

                {mensagemAgendamento && horariosAgrupados.length > 0 && (
                  <p className="mensagem-etapa-agendamento" role="status">
                    {mensagemAgendamento}
                  </p>
                )}

                <div className="acoes-etapa-agendamento">
                  <button
                    type="button"
                    className="botao-secundario-agendamento"
                    onClick={() => {
                      setEtapaAgendamento(1);
                      setMensagemAgendamento("");
                    }}
                  >
                    ← Voltar
                  </button>
                  <button
                    type="button"
                    className="botao-primario-agendamento"
                    onClick={() => {
                      if (!slotSelecionado) {
                        setMensagemAgendamento("Selecione um horário para continuar.");
                        return;
                      }
                      setEtapaAgendamento(3);
                      setMensagemAgendamento("");
                    }}
                    disabled={!slotSelecionado}
                  >
                    Continuar →
                  </button>
                </div>
              </section>
            )}

            {etapaAgendamento === 3 && (
              <section className="confirmacao-agendamento">
                <div className="detalhes-consulta">
                  <div className="detalhe-profissional-agendamento">
                    <strong>{slotSelecionado?.doctorName}</strong>
                    <span>Clínico Geral</span>
                  </div>
                  <strong>{unidadeAtendimento.nome}</strong>
                  <div className="detalhe-data-agendamento">
                    <span aria-hidden="true">▦</span>
                    <span>
                      {formatarDataExibicao(agendamento.data)}, às {agendamento.horario}
                    </span>
                  </div>
                  <div className="endereco-agendamento">
                    <span>Endereço</span>
                    <span>{unidadeAtendimento.endereco}</span>
                    <span>{unidadeAtendimento.cidadeCep}</span>
                  </div>
                </div>

                {mensagemAgendamento && (
                  <p className="mensagem-etapa-agendamento" role="status">
                    {mensagemAgendamento}
                  </p>
                )}

                <div className="acoes-etapa-agendamento">
                  <button
                    type="button"
                    className="botao-secundario-agendamento"
                    onClick={() => {
                      setEtapaAgendamento(2);
                      setMensagemAgendamento("");
                    }}
                  >
                    ← Voltar
                  </button>
                  <button
                    type="button"
                    className="botao-primario-agendamento"
                    onClick={confirmarAgendamento}
                    disabled={processandoAgendamento}
                  >
                    {processandoAgendamento
                      ? "Confirmando..."
                      : "Confirmar Agendamento"}
                  </button>
                </div>
              </section>
            )}
          </main>
        )
      ) : telaAtual === "login" ? (
        <main className="conteudo-login">
          <section className="lado-esquerdo">
            <h1>
              Cuidar de você
              <br />
              pode ser <strong>mais simples</strong>
            </h1>

            <p>
              Agende seu Clínico Geral de forma prática, segura e acessível
            </p>

            <div className="espaco-imagem">
              <img
                src="/imagens/casal-idosos.png"
                alt="Casal de idosos sorrindo"
                className="imagem-idosos"
              />
            </div>
          </section>

          <section className="lado-direito">
            <form className="card-login" onSubmit={entrar}>
              <h2>Acesse sua conta</h2>
              <p>Informe seus dados para entrar na Agenda Fácil.</p>

              <label htmlFor="identificador">CPF</label>
              <input
                id="identificador"
                name="identificador"
                type="text"
                autoComplete="username"
                placeholder="Digite seu CPF (apenas números)"
                aria-label="Digite seu CPF"
                inputMode="numeric"
                value={identificador}
                onChange={alterarIdentificador}
                onBlur={() => setIdentificadorTocado(true)}
                aria-invalid={identificadorInvalido}
                aria-describedby={
                  identificadorInvalido ? "erro-identificador" : undefined
                }
                maxLength={14}
                required
              />

              {identificadorInvalido && (
                <p
                  id="erro-identificador"
                  className="erro-identificador"
                  role="alert"
                >
                  Informe um CPF, e-mail ou telefone válido.
                </p>
              )}

              <label htmlFor="senha-login">Senha</label>
              <div className="campo-senha">
                <input
                  id="senha-login"
                  name="senha"
                  type={mostrarSenha ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Digite sua senha"
                  inputMode="numeric"
                  value={senhaLogin}
                  onChange={(evento) => {
                    setSenhaLogin(evento.target.value.replace(/\D/g, ""));
                    setMensagem("");
                  }}
                  required
                />

                <button
                  type="button"
                  className="botao-visualizar-senha"
                  onClick={() => setMostrarSenha((anterior) => !anterior)}
                  aria-label={
                    mostrarSenha ? "Ocultar senha" : "Visualizar senha"
                  }
                  aria-pressed={mostrarSenha}
                  title={mostrarSenha ? "Ocultar senha" : "Visualizar senha"}
                >
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
                    <circle cx="12" cy="12" r="3" />
                    {mostrarSenha && <path d="M3 21 21 3" />}
                  </svg>
                </button>
              </div>

              <button
                type="button"
                className="esqueci-senha"
                onClick={() =>
                  setMensagem("A recuperação de senha será criada.")
                }
              >
                Esqueci minha senha
              </button>

              <button type="submit" className="botao-entrar">
                Entrar
              </button>

              <button
                type="button"
                className="botao-cadastro"
                onClick={abrirCadastro}
              >
                Ainda não tenho cadastro
              </button>

              <button
                type="button"
                className="botao-previa-agendamento"
                onClick={abrirInicio}
              >
                Ver página inicial
              </button>

              {mensagem && (
                <p role="status" className="mensagem">
                  {mensagem}
                </p>
              )}
            </form>
          </section>
        </main>
      ) : telaAtual === "cadastro" && etapaCadastro === 2 ? (
        <main className="pagina-sucesso-cadastro">
          <section
            className="card-sucesso-cadastro"
            aria-labelledby="titulo-sucesso-cadastro"
          >
            <svg
              className="icone-sucesso-cadastro"
              viewBox="0 0 120 120"
              fill="none"
              aria-hidden="true"
            >
              <circle
                cx="60"
                cy="60"
                r="48"
                stroke="currentColor"
                strokeWidth="8"
              />
              <path
                d="M34 60l18 18 36-42"
                stroke="currentColor"
                strokeWidth="9"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>

            <h1 id="titulo-sucesso-cadastro">
              Cadastro Realizado com Sucesso!
            </h1>

            <p>
              Seu cadastro foi salvo em nosso sistema.
              <br />
              Agora você já pode agendar seu atendimento com o Clínico Geral
            </p>

            <div className="acoes-sucesso-cadastro">
              <button
                type="button"
                className="botao-sucesso-voltar"
                onClick={() => setEtapaCadastro(1)}
              >
                ← Voltar
              </button>

              <button
                type="button"
                className="botao-sucesso-inicio"
                onClick={abrirInicio}
              >
                Ir para Início
              </button>
            </div>
          </section>
        </main>
      ) : (
        <main className="conteudo-cadastro">
          <nav className="caminho-cadastro" aria-label="Navegação">
            <button type="button" onClick={voltarParaLogin}>
              Início
            </button>
            <span aria-hidden="true">›</span>
            <span>Cadastro</span>
          </nav>

          <h1>Cadastro do Beneficiário</h1>
          <p className="descricao-cadastro">
            Preencha os dados abaixo para continuar
          </p>

          <div className="layout-cadastro">
            <section className="card-login card-cadastro">
              <div className="etapas-cadastro">
                <span className={etapaCadastro === 1 ? "etapa-ativa" : ""}>
                  1. Seus dados
                </span>
                <span
                  className={
                    etapaCadastro === 2
                      ? "etapa-ativa"
                      : "etapa-pendente"
                  }
                >
                  {etapaCadastro === 2 ? (
                    "2. Confirmação"
                  ) : (
                    <>
                      <span className="numero-etapa">2</span>
                      Confirmação
                    </>
                  )}
                </span>
              </div>

              <form onSubmit={continuarCadastro}>
                <label htmlFor="nome-cadastro">Nome completo</label>
                <input
                  id="nome-cadastro"
                  name="nome"
                  type="text"
                  autoComplete="name"
                  placeholder="Digite seu nome completo"
                  value={dadosCadastro.nome}
                  onChange={atualizarCadastro}
                  onBlur={() => marcarCampoTocado("nome")}
                  aria-invalid={Boolean(obterErroCadastro("nome"))}
                  required
                />
                {obterErroCadastro("nome") && (
                  <p className="erro-identificador" role="alert">
                    {obterErroCadastro("nome")}
                  </p>
                )}

                <label htmlFor="cpf-cadastro">CPF</label>
                <input
                  id="cpf-cadastro"
                  name="cpf"
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  placeholder="Digite seu CPF"
                  maxLength={14}
                  value={dadosCadastro.cpf}
                  onChange={atualizarCadastro}
                  onBlur={() => marcarCampoTocado("cpf")}
                  aria-invalid={Boolean(obterErroCadastro("cpf"))}
                  required
                />
                {obterErroCadastro("cpf") && (
                  <p className="erro-identificador" role="alert">
                    {obterErroCadastro("cpf")}
                  </p>
                )}

                <label htmlFor="celular-cadastro">Telefone</label>
                <input
                  id="celular-cadastro"
                  name="celular"
                  type="text"
                  inputMode="numeric"
                  autoComplete="tel"
                  placeholder="(00) 00000-0000"
                  maxLength={15}
                  value={dadosCadastro.celular}
                  onChange={atualizarCadastro}
                  onBlur={() => marcarCampoTocado("celular")}
                  aria-invalid={Boolean(obterErroCadastro("celular"))}
                  required
                />
                {obterErroCadastro("celular") && (
                  <p className="erro-identificador" role="alert">
                    {obterErroCadastro("celular")}
                  </p>
                )}

                <label htmlFor="senha-cadastro">Senha</label>
                <input
                  id="senha-cadastro"
                  name="senha"
                  type={mostrarSenhaCadastro ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Digite sua senha"
                  inputMode="numeric"
                  value={dadosCadastro.senha}
                  onChange={atualizarCadastro}
                  onBlur={() => marcarCampoTocado("senha")}
                  aria-invalid={Boolean(obterErroCadastro("senha"))}
                  required
                />
                {obterErroCadastro("senha") && (
                  <p className="erro-identificador" role="alert">
                    {obterErroCadastro("senha")}
                  </p>
                )}

                <label className="mostrar-senha-cadastro">
                  <input
                    type="checkbox"
                    checked={mostrarSenhaCadastro}
                    onChange={(evento) =>
                      setMostrarSenhaCadastro(evento.target.checked)
                    }
                  />
                  Mostrar senha
                </label>

                <div className="botoes-etapa">
                  <button
                    type="button"
                    className="botao-cadastro"
                    onClick={voltarParaLogin}
                  >
                    ← Voltar
                  </button>
                  <button type="submit" className="botao-entrar">
                    Continuar →
                  </button>
                </div>
              </form>
            </section>

            <aside className="apoio-cadastro">
              <img
                src="/imagens/imagens.png"
                alt="Ilustração de cadastro"
                className="imagem-apoio-cadastro"
              />

              <div className="aviso-cadastro">
                <h2>Importante</h2>
                <p>
                  O preenchimento dos dados é obrigatório para concluir o
                  cadastro.
                </p>
              </div>
            </aside>
          </div>

          <button
            type="button"
            className="botao-voltar-topo"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          >
            Voltar ao Topo ↑
          </button>
        </main>
      )}
    </div>
  );
}

export default App;
