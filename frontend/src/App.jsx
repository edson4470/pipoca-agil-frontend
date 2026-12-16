import { useEffect, useState } from "react";
import "./App.css";

const API_BASE_URL = (import.meta.env.VITE_API_URL || "/api").replace(/\/+$/, "");

const especialidadesDisponiveis = [
  { codigo: "CLINICO_GERAL", nome: "Clínico Geral" },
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
  const cpf = valor.replace(/\D/g, "");
  return /^\d{11}$/.test(cpf);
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

function validarTelefoneFixo(valor) {
  const numeros = valor.replace(/\D/g, "");
  return !numeros || /^[1-9][1-9][2-5]\d{7}$/.test(numeros);
}

function validarDataNascimento(valor) {
  return Boolean(valor) && valor < obterDataLocal();
}

function validarSenha(valor) {
  return /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&._-])[A-Za-z\d@$!%*?&._-]{8,72}$/.test(valor);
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

function obterDataLocal() {
  const hoje = new Date();
  const ano = hoje.getFullYear();
  const mes = String(hoje.getMonth() + 1).padStart(2, "0");
  const dia = String(hoje.getDate()).padStart(2, "0");

  return `${ano}-${mes}-${dia}`;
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
  const [localSelecionado, setLocalSelecionado] = useState(false);
  const [etapaCadastro, setEtapaCadastro] = useState(1);

  const [mensagem, setMensagem] = useState("");
  const [mensagemCadastro, setMensagemCadastro] = useState("");
  const [mensagemInicio, setMensagemInicio] = useState("");
  const [salvandoCadastro, setSalvandoCadastro] = useState(false);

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
    dataNascimento: "",
    telefoneFixo: "",
    pwd: "",
    email: "",
    senha: "",
    confirmarSenha: "",
  });

  const [camposTocados, setCamposTocados] = useState({});
  const [mostrarSenhaCadastro, setMostrarSenhaCadastro] = useState(false);

  const [agendamento, setAgendamento] = useState({
    especialidade: "CLINICO_GERAL",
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

  const especialidadeSelecionada = especialidadesDisponiveis.find(
    (especialidade) => especialidade.codigo === agendamento.especialidade
  );

  const profissionaisDisponiveis = Array.from(
    new Map(
      slotsDisponiveis.map((slot) => [
        slot.doctorId,
        { id: slot.doctorId, nome: slot.doctorName },
      ])
    ).values()
  );

  const profissionalSelecionado = profissionaisDisponiveis.find(
    (profissional) => profissional.id === agendamento.profissional
  );

  const modalidadeApi = agendamento.modalidade.toUpperCase();

  const slotsDoProfissional = slotsDisponiveis.filter(
    (slot) =>
      slot.doctorId === agendamento.profissional &&
      slot.modality === modalidadeApi
  );

  const slotSelecionado = slotsDisponiveis.find(
    (slot) => String(slot.id) === String(agendamento.slotId)
  );

  useEffect(() => {
    if (telaAtual !== "agendamento" || !agendamento.data) {
      setSlotsDisponiveis([]);
      return undefined;
    }

    let ignorarResposta = false;

    async function buscarHorarios() {
      setCarregandoSlots(true);
      setMensagemAgendamento("");

      const parametros = new URLSearchParams({
        specialty: agendamento.especialidade,
        from: agendamento.data,
        to: agendamento.data,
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
            horario: "",
            slotId: "",
          }));
          setReservaAtiva(null);
          setAgendamentoConfirmado(false);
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
  }, [telaAtual, agendamento.data, agendamento.especialidade]);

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
          identificador: identificador.trim(),
          password: senhaLogin,
        }),
      });

      const dados = await resposta.json().catch(() => ({}));

      if (!resposta.ok) {
        setMensagem(dados.message || "E-mail, CPF, telefone ou senha inválidos.");
        return;
      }

      setUsuarioAtual(dados);
      setTelaAtual("inicio");
      setMensagemInicio("");
    } catch {
      setMensagem("Não foi possível conectar ao servidor. Confira se o backend está rodando.");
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
    setMensagemCadastro("");
  }

  function voltarParaLogin() {
    setTelaAtual("login");
    setEtapaCadastro(1);
    setMensagemCadastro("");
    setMensagemAgendamento("");
    setMensagemInicio("");
  }

  function abrirAgendamento() {
    setTelaAtual("agendamento");
    setMensagemAgendamento("");
    setMensagemInicio("");
    setLocalSelecionado(false);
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
      consultas: "A tela Minhas Consultas será conectada ao sistema na próxima etapa.",
      profissionais: "A tela Meus Profissionais será conectada ao sistema na próxima etapa.",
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

    if (name === "telefoneFixo") {
      novoValor = formatarTelefone(value);
    }

    setDadosCadastro((dadosAtuais) => ({
      ...dadosAtuais,
      [name]: novoValor,
    }));

    setMensagemCadastro("");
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

    if (campo === "cpf" && !validarCPF(dadosCadastro.cpf)) {
      return "Digite os 11 números do CPF.";
    }

    if (campo === "celular") {
      const numeros = dadosCadastro.celular.replace(/\D/g, "");

      if (numeros.length < 11) {
        return "Digite DDD e número do telefone.";
      }

      if (!validarCelular(dadosCadastro.celular)) {
        return "Informe um telefone celular válido com DDD.";
      }
    }

    if (campo === "senha" && !validarSenha(dadosCadastro.senha)) {
    return "Use de 8 a 72 caracteres, com letra maiúscula, letra minúscula, número e símbolo.";
  }
}
  async function continuarCadastro(evento) {
    evento.preventDefault();

    if (salvandoCadastro) {
      return;
    }

    setCamposTocados((atuais) => ({
      ...atuais,
      nome: true,
      cpf: true,
      celular: true,
      senha: true,
    }));

    const dadosValidos =
      Boolean(dadosCadastro.nome.trim()) &&
      validarCPF(dadosCadastro.cpf) &&
      validarCelular(dadosCadastro.celular) &&
      validarSenha(dadosCadastro.senha);

    if (!dadosValidos) {
      return;
    }

    setSalvandoCadastro(true);
    setMensagemCadastro("");

    try {
      const resposta = await fetch(`${API_BASE_URL}/scheduling/patient/save`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          name: dadosCadastro.nome.trim(),
          CPF: dadosCadastro.cpf.replace(/\D/g, ""),
          cellPhone: dadosCadastro.celular.replace(/\D/g, ""),
          password: dadosCadastro.senha,
          confirmPassword: dadosCadastro.senha,
        }),
      });

      if (!resposta.ok) {
        const texto = await resposta.text();
        let mensagemErro = texto;

        if (texto) {
          try {
            const dadosErro = JSON.parse(texto);
            mensagemErro =
              dadosErro.message ||
              Object.values(dadosErro)
                .filter((valor) => typeof valor === "string")
                .join(" ") ||
              texto;
          } catch {
            mensagemErro = texto;
          }
        }

        throw new Error(
          mensagemErro || "Não foi possível concluir o cadastro."
        );
      }

      setEtapaCadastro(2);
      setMensagemCadastro("");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (erro) {
      setMensagemCadastro(
        erro.message ||
          "Não foi possível conectar ao servidor. Confira se o backend está rodando."
      );
    } finally {
      setSalvandoCadastro(false);
    }
  }

  function atualizarAgendamento(evento) {
    const { name, value } = evento.target;

    setAgendamento((atual) => ({
      ...atual,
      [name]: value,
      ...(name === "data" || name === "especialidade"
        ? { profissional: "", horario: "", slotId: "" }
        : {}),
      ...(name === "profissional" || name === "modalidade"
        ? { horario: "", slotId: "" }
        : {}),
    }));

    setMensagemAgendamento("");

    if (
      name === "data" ||
      name === "especialidade" ||
      name === "profissional" ||
      name === "modalidade"
    ) {
      setReservaAtiva(null);
      setAgendamentoConfirmado(false);
    }
  }

  function selecionarHorario(slot) {
    setAgendamento((atual) => ({
      ...atual,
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
      setMensagemAgendamento(
        "Selecione a especialidade, a data, o profissional e um horário disponível."
      );
      return;
    }

    if (agendamentoConfirmado) {
      return;
    }

    const pacienteId = encodeURIComponent(usuarioAtual.patientId);
    const baseUrl = `${API_BASE_URL}/scheduling/agenda/slots/${slotSelecionado.id}`;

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
        setMensagemAgendamento(
          "Horário reservado por 60 segundos. Clique novamente para confirmar a consulta."
        );
        return;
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
            "A reserva expirou ou não pôde ser confirmada. Tente reservar o horário novamente."
        );
      }

      setAgendamentoConfirmado(true);
      setReservaAtiva(null);
      setMensagemAgendamento(
        "Consulta confirmada com sucesso. O horário foi salvo na agenda."
      );
    } catch (erro) {
      if (confirmacaoEmAndamento) {
        setReservaAtiva(null);
      }
      setMensagemAgendamento(erro.message || "Falha ao processar o agendamento.");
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
        telaAtual === "inicio" ? "cabecalho-inicio cabecalho-cadastro" : ""
        } ${telaAtual === "cadastro" ? "cabecalho-cadastro" : ""}`}
      >
        {telaAtual === "cadastro" || telaAtual === "inicio" ? (
          <div className="marca-cadastro" aria-label="Agenda Fácil">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M20.8 8.8c0 5.2-8.8 11-8.8 11S3.2 14 3.2 8.8A4.7 4.7 0 0 1 12 6a4.7 4.7 0 0 1 8.8 2.8Z" />
            </svg>
            <span>Agenda Fácil</span>
          </div>
        ) : telaAtual === "login" ? (
          <div className="marca-login" aria-label="Agenda Fácil">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M20.8 8.8c0 5.2-8.8 11-8.8 11S3.2 14 3.2 8.8A4.7 4.7 0 0 1 12 6a4.7 4.7 0 0 1 8.8 2.8Z" />
            </svg>
            <span>Agenda Fácil</span>
          </div>
        ) : (
          <img
            src="/imagens/logo-agenda-facil.png"
            alt="Agenda Fácil"
            className="logo"
          />
        )}

        <div
          className="controles-acessibilidade"
          role="group"
          aria-label="Controles de acessibilidade"
        >
          <span className="rotulo-acessibilidade">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="9" />
              <circle cx="12" cy="7" r="1" />
              <path d="M6.5 10.5h11M12 10.5v4.2m0 0-3 4m3-4 3 4" />
            </svg>
            Acessibilidade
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

        {telaAtual === "cadastro" && (
          <button
            type="button"
            className="botao-notificacao-cadastro"
            aria-label="Notificações"
            title="Notificações"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" />
            </svg>
          </button>
        )}

        {telaAtual === "inicio" && (
          <div className="acoes-cabecalho-inicio">
            <button
              type="button"
              className="botao-notificacao"
              aria-label="Notificações"
              onClick={() =>
                setMensagemInicio("Você não tem notificações novas.")
              }
            >
              ♧
            </button>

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
              <span>Olá, {usuarioAtual?.userName?.trim() || "Usuário"}</span>
              <span aria-hidden="true">⌄</span>
            </button>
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
        <main className="conteudo-agendamento">
        {!localSelecionado ? (
  <section className="selecao-local-agendamento">
    <nav className="local-navegacao" aria-label="Navegação">
      <button type="button" onClick={voltarParaInicio}>
        ⌂ Início
      </button>
      <span aria-hidden="true">›</span>
      <span>Agendar consulta</span>
    </nav>

    <h1>Agendar Consulta</h1>

    <p className="local-subtitulo">
      Siga os passos para marcar sua consulta com o Clínico Geral
    </p>

    <ol className="local-passos">
      <li><span className="local-passo-ativo">1</span> Local</li>
      <li><span>2</span> Profissional com dia e horário</li>
      <li><span>3</span> Confirmação</li>
    </ol>

    <p className="local-instrucao">
      Selecione a unidade abaixo (em breve teremos mais locais para melhor atendê-lo)
    </p>

    <button
      type="button"
      className="local-cartao"
      onClick={() => setLocalSelecionado(true)}
    >
      <span>Unidade de Atendimento</span>
      <strong>Unidade Básica de Saúde Central</strong>
      <span>Rua das Flores, 120, Centro</span>
      <span>Rio Claro/SP. CEP 13500-000</span>
    </button>

    <button
      type="button"
      className="local-voltar"
      onClick={voltarParaInicio}
    >
      ← Voltar
    </button>
  </section>
) : (
  <>
    <button
      type="button"
      className="local-voltar"
      onClick={() => setLocalSelecionado(false)}
    >
      ← Voltar ao local
    </button>
          <nav className="caminho-cadastro" aria-label="Navegação">
            <button type="button" onClick={voltarParaInicio}>
              Início
            </button>
            <span aria-hidden="true">›</span>
            <span>Agendar consulta</span>
          </nav>

          <div className="titulo-agendamento">
            <div>
              <h1>Agendar consulta</h1>
              <p>Escolha o profissional, a data e um horário disponível.</p>
            </div>
            <span className="etiqueta-etapa">Etapa 1 de 2</span>
          </div>

          <div className="aviso-demonstracao" role="note">
            <strong>Horários do sistema:</strong> selecione a especialidade e a
            data para consultar os horários disponíveis.
          </div>

          <div className="layout-agendamento">
            <form className="card-agendamento" onSubmit={confirmarAgendamento}>
              <section className="secao-agendamento">
                <h2>1. Escolha o atendimento</h2>
                <label htmlFor="modalidade">Modalidade da consulta</label>
                <select
                  id="modalidade"
                  name="modalidade"
                  value={agendamento.modalidade}
                  onChange={atualizarAgendamento}
                  disabled={Boolean(reservaAtiva) || agendamentoConfirmado}
                >
                  <option value="Presencial">Presencial</option>
                  <option value="Teleconsulta">Teleconsulta</option>
                </select>
              </section>

              <section className="secao-agendamento">
                <h2>2. Escolha a especialidade</h2>
                <label htmlFor="especialidade">Especialidade</label>
                <select
                  id="especialidade"
                  name="especialidade"
                  value={agendamento.especialidade}
                  onChange={atualizarAgendamento}
                  disabled={Boolean(reservaAtiva) || agendamentoConfirmado}
                  required
                >
                  {especialidadesDisponiveis.map((especialidade) => (
                    <option
                      key={especialidade.codigo}
                      value={especialidade.codigo}
                    >
                      {especialidade.nome}
                    </option>
                  ))}
                </select>
              </section>

              <section className="secao-agendamento">
                <h2>3. Escolha a data</h2>
                <label htmlFor="data-consulta">Data da consulta</label>
                <input
                  id="data-consulta"
                  name="data"
                  type="date"
                  min={obterDataLocal()}
                  value={agendamento.data}
                  onChange={atualizarAgendamento}
                  disabled={Boolean(reservaAtiva) || agendamentoConfirmado}
                  required
                />

                {carregandoSlots && (
                  <p className="ajuda-agendamento" role="status">
                    Buscando horários disponíveis...
                  </p>
                )}
              </section>

              <section className="secao-agendamento">
                <h2>4. Escolha o profissional e o horário</h2>
                <label htmlFor="profissional">Profissional</label>
                <select
                  id="profissional"
                  name="profissional"
                  value={agendamento.profissional}
                  onChange={atualizarAgendamento}
                  disabled={
                    !agendamento.data ||
                    carregandoSlots ||
                    profissionaisDisponiveis.length === 0 ||
                    Boolean(reservaAtiva)
                  }
                  required
                >
                  <option value="">
                    {profissionaisDisponiveis.length
                      ? "Selecione um profissional"
                      : "Nenhum profissional disponível"}
                  </option>
                  {profissionaisDisponiveis.map((profissional) => (
                    <option key={profissional.id} value={profissional.id}>
                      {profissional.nome}
                    </option>
                  ))}
                </select>

                <span className="rotulo-horarios">
                  Horários disponíveis
                </span>
                <div
                  className="grade-horarios"
                  role="group"
                  aria-label="Horários"
                >
                  {slotsDoProfissional.map((slot) => (
                    <button
                      key={slot.id}
                      type="button"
                      className={
                        String(agendamento.slotId) === String(slot.id)
                          ? "horario-selecionado"
                          : ""
                      }
                      onClick={() => selecionarHorario(slot)}
                      disabled={Boolean(reservaAtiva) || agendamentoConfirmado}
                      aria-pressed={
                        String(agendamento.slotId) === String(slot.id)
                      }
                    >
                      {slot.time.slice(0, 5)}
                    </button>
                  ))}
                </div>

                {agendamento.data &&
                  !carregandoSlots &&
                  !slotsDoProfissional.length && (
                    <p className="ajuda-agendamento">
                      {slotsDisponiveis.length
                        ? "Selecione um profissional para ver os horários."
                        : "Não há horários disponíveis nesta data para a especialidade selecionada."}
                    </p>
                  )}

                {!agendamento.data && (
                  <p className="ajuda-agendamento">
                    Selecione a data para carregar os horários do sistema.
                  </p>
                )}
              </section>

              <button
                type="submit"
                className="botao-entrar botao-confirmar-agendamento"
                disabled={processandoAgendamento || agendamentoConfirmado}
              >
                {processandoAgendamento
                  ? "Processando..."
                  : agendamentoConfirmado
                    ? "Consulta confirmada"
                    : reservaAtiva
                      ? "Confirmar consulta"
                      : "Reservar horário"}
              </button>

              {reservaAtiva && !agendamentoConfirmado && (
                <p className="mensagem-agendamento" role="status">
                  Reserva válida até {new Date(reservaAtiva.expiresAt).toLocaleTimeString("pt-BR")}.
                  Confirme dentro de 60 segundos.
                </p>
              )}

              {mensagemAgendamento && (
                <p
                  className="mensagem-agendamento"
                  role="status"
                  aria-live="polite"
                >
                  {mensagemAgendamento}
                </p>
              )}
            </form>

            <aside className="resumo-agendamento">
              <h2>Resumo da consulta</h2>

              <div className="item-resumo">
                <span>Modalidade</span>
                <strong>{agendamento.modalidade}</strong>
              </div>

              <div className="item-resumo">
                <span>Profissional</span>
                <strong>
                  {profissionalSelecionado
                    ? profissionalSelecionado.nome
                    : "A selecionar"}
                </strong>
              </div>

              <div className="item-resumo">
                <span>Especialidade</span>
                <strong>{especialidadeSelecionada?.nome || "A selecionar"}</strong>
              </div>

              <div className="item-resumo">
                <span>Data</span>
                <strong>
                  {agendamento.data
                    ? formatarDataExibicao(agendamento.data)
                    : "A selecionar"}
                </strong>
              </div>

              <div className="item-resumo">
                <span>Horário</span>
                <strong>{agendamento.horario || "A selecionar"}</strong>
              </div>

              <p className="texto-resumo">
                Você poderá revisar os dados antes de concluir o agendamento.
              </p>
            </aside>
          </div>
            </>
)}
        </main>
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
              <p>Informe seus dados para entrar na Agenda Fácil</p>

              <label htmlFor="identificador">CPF</label>
              <div className="campo-cpf">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="8" r="3.2" />
                  <path d="M5.5 20c.5-3.7 2.7-5.5 6.5-5.5s6 1.8 6.5 5.5" />
                </svg>
                <input
                  id="identificador"
                  name="identificador"
                  type="text"
                  inputMode="numeric"
                  autoComplete="username"
                  placeholder="Digite seu CPF (apenas números)"
                  aria-label="Digite seu CPF (apenas números)"
                  value={identificador}
                  onChange={alterarIdentificador}
                  onBlur={() => setIdentificadorTocado(true)}
                  aria-invalid={identificadorInvalido}
                  maxLength={14}
                  required
                />
              </div>



              <label htmlFor="senha-login">Senha</label>
              <div className="campo-senha">
                <input
                  id="senha-login"
                  name="senha"
                  type={mostrarSenha ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Digite sua senha"
                  value={senhaLogin}
                  onChange={(evento) => {
                    setSenhaLogin(evento.target.value);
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
      ) : (
        etapaCadastro === 1 ? (
          <main className="conteudo-cadastro pagina-cadastro-referencia">
            <nav className="caminho-cadastro" aria-label="Navegação">
              <button type="button" onClick={voltarParaLogin}>
                <span aria-hidden="true">⌂</span> Início
              </button>
              <span aria-hidden="true">›</span>
              <span>Cadastro</span>
            </nav>

            <div className="intro-cadastro">
              <div>
                <h1>Cadastro do Beneficiário</h1>
                <p>Preencha os dados abaixo para continuar</p>
              </div>
              <div className="ilustracao-cadastro" aria-hidden="true">
                <svg viewBox="0 0 220 170" fill="none">
                  <path d="m162 25 3-15m15 20 10-11" stroke="currentColor" strokeWidth="7" strokeLinecap="round" />
                  <g transform="rotate(-10 106 82)">
                    <rect x="28" y="38" width="144" height="98" rx="17" fill="#f7fbff" stroke="currentColor" strokeWidth="7" />
                    <circle cx="70" cy="77" r="17" fill="#4b82d0" />
                    <path d="M44 118c2-19 12-29 26-29s24 10 26 29" fill="#4b82d0" />
                    <path d="M111 64h42M111 83h35M111 102h27" stroke="#aac6ed" strokeWidth="9" strokeLinecap="round" />
                  </g>
                  <circle cx="169" cy="120" r="29" fill="#2458a7" />
                  <path d="M169 106v28m-14-14h28" stroke="white" strokeWidth="8" strokeLinecap="round" />
                </svg>
              </div>
            </div>

            <div className="layout-cadastro">
              <section className="card-login card-cadastro">
                <div className="etapas-cadastro" aria-label="Etapa 1 de 2">
                  <span className="etapa-ativa">
                    <span className="numero-etapa">1</span> Seus dados
                  </span>
                  <span>
                    <span className="numero-etapa">2</span> Confirmação
                  </span>
                </div>

                <form className="formulario-cadastro" onSubmit={continuarCadastro}>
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
                  {obterErroCadastro("nome") && <p className="erro-identificador" role="alert">{obterErroCadastro("nome")}</p>}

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
                  {obterErroCadastro("cpf") && <p className="erro-identificador" role="alert">{obterErroCadastro("cpf")}</p>}

                  <label htmlFor="celular-cadastro">Telefone</label>
                  <input
                    id="celular-cadastro"
                    name="celular"
                    type="tel"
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
                  {obterErroCadastro("celular") && <p className="erro-identificador" role="alert">{obterErroCadastro("celular")}</p>}

                  <label htmlFor="senha-cadastro">Senha</label>
                  <input
                    id="senha-cadastro"
                    name="senha"
                    type={mostrarSenhaCadastro ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Crie sua senha"
                    value={dadosCadastro.senha}
                    onChange={atualizarCadastro}
                    onBlur={() => marcarCampoTocado("senha")}
                    aria-invalid={Boolean(obterErroCadastro("senha"))}
                    required
                  />
                  {obterErroCadastro("senha") && <p className="erro-identificador" role="alert">{obterErroCadastro("senha")}</p>}

                  <label className="mostrar-senha-cadastro">
                    <input
                      type="checkbox"
                      checked={mostrarSenhaCadastro}
                      onChange={(evento) => setMostrarSenhaCadastro(evento.target.checked)}
                    />
                    Mostrar senha
                  </label>

                  <div className="botoes-etapa">
                    <button type="button" className="botao-voltar-cadastro" onClick={voltarParaLogin}>
                      <span aria-hidden="true">←</span> Voltar
                    </button>
                    <button
                      type="submit"
                      className="botao-continuar-cadastro"
                      disabled={salvandoCadastro}
                    >
                      {salvandoCadastro ? (
                        "Salvando..."
                      ) : (
                        <>Continuar <span aria-hidden="true">→</span></>
                      )}
                    </button>
                  </div>
                  {mensagemCadastro && (
                    <p className="mensagem" role="status" aria-live="polite">
                      {mensagemCadastro}
                    </p>
                  )}
                </form>
              </section>

              <aside className="apoio-cadastro">
                <div className="aviso-cadastro">
                  <span className="icone-aviso-cadastro" aria-hidden="true">ⓘ</span>
                  <div>
                    <h2>Importante</h2>
                    <p>É obrigatório o preenchimento de todos os dados para ter seu cadastro efetuado.</p>
                  </div>
                </div>
              </aside>
            </div>

            <button type="button" className="botao-voltar-topo" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
              Voltar ao Topo <span aria-hidden="true">↑</span>
            </button>
          </main>
        ) : (
          <main className="conteudo-sucesso-cadastro">
            <section className="card-sucesso-cadastro" aria-labelledby="titulo-sucesso-cadastro">
              <img
  className="icone-sucesso-cadastro"
  src="/imagens/confirmado.webp"
  alt=""
  aria-hidden="true"
/>

              <h1 id="titulo-sucesso-cadastro">Cadastro Realizado com Sucesso!</h1>
              <p>
                Seu cadastro foi salvo em nosso sistema
                <br />
                Agora você já pode agendar seu atendimento com o Clínico Geral
              </p>

              <div className="acoes-sucesso-cadastro">
                <button type="button" className="botao-voltar-cadastro" onClick={() => setEtapaCadastro(1)}>
                  <span aria-hidden="true">←</span> Voltar
                </button>
                <button type="button" className="botao-continuar-cadastro" onClick={abrirInicio}>
                  <span aria-hidden="true">⌂</span> Ir para Início
                </button>
              </div>
            </section>
          </main>
        )
      )}
    </div>
  );
}

export default App;
