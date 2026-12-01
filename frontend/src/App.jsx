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
  const cpf = valor.replace(/\D/g, "");

  if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) {
    return false;
  }

  for (let tamanho = 9; tamanho <= 10; tamanho += 1) {
    let soma = 0;

    for (let i = 0; i < tamanho; i += 1) {
      soma += Number(cpf[i]) * (tamanho + 1 - i);
    }

    const resto = (soma * 10) % 11;
    const digito = resto === 10 ? 0 : resto;

    if (digito !== Number(cpf[tamanho])) {
      return false;
    }
  }

  return true;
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

function obterDataLocal() {
  const hoje = new Date();
  const ano = hoje.getFullYear();
  const mes = String(hoje.getMonth() + 1).padStart(2, "0");
  const dia = String(hoje.getDate()).padStart(2, "0");

  return `${ano}-${mes}-${dia}`;
}

function validarDataNascimento(valor) {
  return Boolean(valor) && valor < obterDataLocal();
}

function validarSenha(valor) {
  return /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&._-])[A-Za-z\d@$!%*?&._-]{8,72}$/.test(
    valor
  );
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

  const [mensagem, setMensagem] = useState("");
  const [mensagemCadastro, setMensagemCadastro] = useState("");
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
    dataNascimento: "",
    telefoneFixo: "",
    pwd: "",
    email: "",
    senha: "",
    confirmarSenha: "",
  });

  const [camposTocados, setCamposTocados] = useState({});
  const [mostrarSenhaCadastro, setMostrarSenhaCadastro] = useState(false);
  const [salvandoCadastro, setSalvandoCadastro] = useState(false);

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

  const especialidadeSelecionada = especialidadesDisponiveis.find(
    (especialidade) => especialidade.codigo === agendamento.especialidade
  );

  const modalidadeApi = agendamento.modalidade.toUpperCase();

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
    setIdentificador(evento.target.value);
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

    if (name === "celular" || name === "telefoneFixo") {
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

    if (campo === "cpf") {
      const numeros = dadosCadastro.cpf.replace(/\D/g, "");

      if (numeros.length < 11) {
        return "CPF incompleto. Digite os 11 números.";
      }

      if (!validarCPF(numeros)) {
        return "CPF inválido. Confira os números digitados.";
      }
    }

    if (campo === "dataNascimento") {
      if (!dadosCadastro.dataNascimento) {
        return "Informe sua data de nascimento.";
      }

      if (!validarDataNascimento(dadosCadastro.dataNascimento)) {
        return "A data de nascimento deve estar no passado.";
      }
    }

    if (campo === "celular") {
      const numeros = dadosCadastro.celular.replace(/\D/g, "");

      if (numeros.length < 11) {
        return "Celular incompleto. Digite DDD e número.";
      }

      if (!validarCelular(dadosCadastro.celular)) {
        return "Informe um celular válido com DDD.";
      }
    }

    if (
      campo === "telefoneFixo" &&
      !validarTelefoneFixo(dadosCadastro.telefoneFixo)
    ) {
      return "Informe um telefone fixo válido com DDD.";
    }

    if (campo === "email" && !validarEmail(dadosCadastro.email)) {
      return "Informe um e-mail válido.";
    }

    if (campo === "senha" && !validarSenha(dadosCadastro.senha)) {
      return "A senha deve ter 8 a 72 caracteres, maiúscula, minúscula, número e caractere especial.";
    }

    if (
      campo === "confirmarSenha" &&
      dadosCadastro.confirmarSenha !== dadosCadastro.senha
    ) {
      return "As senhas não conferem.";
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
      dataNascimento: true,
      telefoneFixo: true,
      email: true,
    }));

    const dadosValidos =
      Boolean(dadosCadastro.nome.trim()) &&
      validarCPF(dadosCadastro.cpf) &&
      validarCelular(dadosCadastro.celular) &&
      validarDataNascimento(dadosCadastro.dataNascimento) &&
      validarTelefoneFixo(dadosCadastro.telefoneFixo) &&
      validarEmail(dadosCadastro.email);

    if (dadosValidos) {
      setEtapaCadastro(2);
      setMensagemCadastro("");
    }
  }

  async function confirmarCadastro(evento) {
    evento.preventDefault();

    setCamposTocados((atuais) => ({
      ...atuais,
      senha: true,
      confirmarSenha: true,
    }));

    const senhasValidas =
      validarSenha(dadosCadastro.senha) &&
      dadosCadastro.confirmarSenha === dadosCadastro.senha;

    if (!senhasValidas) {
      return;
    }

    setMensagemCadastro("");
    setSalvandoCadastro(true);

    try {
      const resposta = await fetch(
        `${API_BASE_URL}/scheduling/patient/save`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            name: dadosCadastro.nome.trim(),
            CPF: dadosCadastro.cpf.replace(/\D/g, ""),
            birthDate: dadosCadastro.dataNascimento,
            email: dadosCadastro.email.trim(),
            cellPhone: dadosCadastro.celular.replace(/\D/g, ""),
            landPhone:
              dadosCadastro.telefoneFixo.replace(/\D/g, "") || null,
            pwd: dadosCadastro.pwd || null,
            password: dadosCadastro.senha,
            confirmPassword: dadosCadastro.confirmarSenha,
          }),
        }
      );

      const textoResposta = await resposta.text();
      let dadosResposta = {};

      if (textoResposta) {
        try {
          dadosResposta = JSON.parse(textoResposta);
        } catch {
          dadosResposta = {};
        }
      }

      if (!resposta.ok) {
        setMensagemCadastro(
          dadosResposta.message ||
            dadosResposta.detail ||
            "Não foi possível concluir o cadastro. Confira os dados e tente novamente."
        );
        return;
      }

      setIdentificador(dadosCadastro.email.trim());
      setSenhaLogin("");
      setIdentificadorTocado(false);
      setMensagem(
        "Cadastro concluído. Entre com seu e-mail, CPF ou telefone e senha."
      );
      setMensagemCadastro("");
      setTelaAtual("login");
      setEtapaCadastro(1);
    } catch {
      setMensagemCadastro(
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
            "A reserva expirou ou não pôde ser confirmada. Tente reservar novamente."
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
        }`}
      >
        <img
          src="/imagens/logo-agenda-facil.png"
          alt="Agenda Fácil"
          className="logo"
        />

        <div
          className="controles-acessibilidade"
          role="group"
          aria-label="Controles de acessibilidade"
        >
          <span className="rotulo-acessibilidade">Acessibilidade</span>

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
              <span>Olá, {usuarioAtual?.userName || "Rosana"}</span>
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
                    Boolean(reservaAtiva) ||
                    agendamentoConfirmado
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

                <span className="rotulo-horarios">Horários disponíveis</span>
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
                  Reserva válida até{" "}
                  {new Date(reservaAtiva.expiresAt).toLocaleTimeString("pt-BR")}.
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
                <span>Especialidade</span>
                <strong>{especialidadeSelecionada?.nome || "A selecionar"}</strong>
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
              <p>Informe seus dados para entrar no sistema.</p>

              <label htmlFor="identificador">Usuário</label>
              <input
                id="identificador"
                name="identificador"
                type="text"
                autoComplete="username"
                placeholder="Digite seu CPF, e-mail ou telefone"
                aria-label="Digite seu CPF, e-mail ou telefone"
                value={identificador}
                onChange={alterarIdentificador}
                onBlur={() => setIdentificadorTocado(true)}
                aria-invalid={identificadorInvalido}
                aria-describedby={
                  identificadorInvalido ? "erro-identificador" : undefined
                }
                maxLength={254}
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
        <main className="conteudo-cadastro">
          <nav className="caminho-cadastro" aria-label="Navegação">
            <button type="button" onClick={voltarParaLogin}>
              Início
            </button>
            <span aria-hidden="true">›</span>
            <span>Cadastro</span>
          </nav>

          <h1>Cadastro do beneficiário</h1>
          <p className="descricao-cadastro">
            Preencha os dados abaixo para continuar.
          </p>

          <div className="layout-cadastro">
            <section className="card-login card-cadastro">
              <div className="etapas-cadastro">
                <span className={etapaCadastro === 1 ? "etapa-ativa" : ""}>
                  1. Seus dados
                </span>
                <span className={etapaCadastro === 2 ? "etapa-ativa" : ""}>
                  2. Confirmação
                </span>
              </div>

              {etapaCadastro === 1 ? (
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
                    placeholder="Digite os 11 números do CPF"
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

                  <label htmlFor="data-nascimento-cadastro">
                    Data de nascimento
                  </label>
                  <input
                    id="data-nascimento-cadastro"
                    name="dataNascimento"
                    type="date"
                    max={obterDataLocal()}
                    value={dadosCadastro.dataNascimento}
                    onChange={atualizarCadastro}
                    onBlur={() => marcarCampoTocado("dataNascimento")}
                    aria-invalid={Boolean(
                      obterErroCadastro("dataNascimento")
                    )}
                    required
                  />
                  {obterErroCadastro("dataNascimento") && (
                    <p className="erro-identificador" role="alert">
                      {obterErroCadastro("dataNascimento")}
                    </p>
                  )}

                  <label htmlFor="celular-cadastro">Celular</label>
                  <input
                    id="celular-cadastro"
                    name="celular"
                    type="text"
                    inputMode="numeric"
                    autoComplete="tel"
                    placeholder="Digite DDD e número do celular"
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

                  <label htmlFor="telefone-fixo-cadastro">
                    Telefone fixo (opcional)
                  </label>
                  <input
                    id="telefone-fixo-cadastro"
                    name="telefoneFixo"
                    type="text"
                    inputMode="numeric"
                    autoComplete="tel-national"
                    placeholder="Digite DDD e telefone fixo"
                    maxLength={14}
                    value={dadosCadastro.telefoneFixo}
                    onChange={atualizarCadastro}
                    onBlur={() => marcarCampoTocado("telefoneFixo")}
                    aria-invalid={Boolean(
                      obterErroCadastro("telefoneFixo")
                    )}
                  />
                  {obterErroCadastro("telefoneFixo") && (
                    <p className="erro-identificador" role="alert">
                      {obterErroCadastro("telefoneFixo")}
                    </p>
                  )}

                  <label htmlFor="pwd-cadastro">
                    Tipo de deficiência (opcional)
                  </label>
                  <select
                    id="pwd-cadastro"
                    name="pwd"
                    value={dadosCadastro.pwd}
                    onChange={atualizarCadastro}
                  >
                    <option value="">Prefiro não informar / Não se aplica</option>
                    <option value="FISICA">Física</option>
                    <option value="VISUAL">Visual</option>
                    <option value="AUDITIVA">Auditiva</option>
                    <option value="INTELECTUAL">Intelectual</option>
                    <option value="PSICOSSOCIAL">Psicossocial</option>
                    <option value="TEA">TEA</option>
                    <option value="MULTIPLA">Múltipla</option>
                  </select>

                  <label htmlFor="email-cadastro">E-mail</label>
                  <input
                    id="email-cadastro"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="Digite seu e-mail"
                    value={dadosCadastro.email}
                    onChange={atualizarCadastro}
                    onBlur={() => marcarCampoTocado("email")}
                    aria-invalid={Boolean(obterErroCadastro("email"))}
                    required
                  />
                  {obterErroCadastro("email") && (
                    <p className="erro-identificador" role="alert">
                      {obterErroCadastro("email")}
                    </p>
                  )}

                  <div className="botoes-etapa">
                    <button
                      type="button"
                      className="botao-cadastro"
                      onClick={voltarParaLogin}
                    >
                      Voltar
                    </button>
                    <button type="submit" className="botao-entrar">
                      Continuar
                    </button>
                  </div>
                </form>
              ) : (
                <form onSubmit={confirmarCadastro}>
                  <h2>Confirme seus dados</h2>

                  <div className="resumo-cadastro">
                    <p><strong>Nome:</strong> {dadosCadastro.nome}</p>
                    <p><strong>CPF:</strong> {dadosCadastro.cpf}</p>
                    <p>
                      <strong>Nascimento:</strong>{" "}
                      {formatarDataExibicao(dadosCadastro.dataNascimento)}
                    </p>
                    <p><strong>Celular:</strong> {dadosCadastro.celular}</p>
                    <p><strong>E-mail:</strong> {dadosCadastro.email}</p>
                  </div>

                  <label htmlFor="senha-cadastro">Crie sua senha</label>
                  <input
                    id="senha-cadastro"
                    name="senha"
                    type={mostrarSenhaCadastro ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Mínimo de 8 caracteres"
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

                  <label htmlFor="confirmar-senha">Confirme sua senha</label>
                  <input
                    id="confirmar-senha"
                    name="confirmarSenha"
                    type={mostrarSenhaCadastro ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Digite a senha novamente"
                    value={dadosCadastro.confirmarSenha}
                    onChange={atualizarCadastro}
                    onBlur={() => marcarCampoTocado("confirmarSenha")}
                    aria-invalid={Boolean(
                      obterErroCadastro("confirmarSenha")
                    )}
                    required
                  />
                  {obterErroCadastro("confirmarSenha") && (
                    <p className="erro-identificador" role="alert">
                      {obterErroCadastro("confirmarSenha")}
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
                      onClick={() => setEtapaCadastro(1)}
                    >
                      Voltar
                    </button>
                    <button
                      type="submit"
                      className="botao-entrar"
                      disabled={salvandoCadastro}
                    >
                      {salvandoCadastro
                        ? "Salvando cadastro..."
                        : "Confirmar cadastro"}
                    </button>
                  </div>

                  {mensagemCadastro && (
                    <p role="status" className="mensagem">
                      {mensagemCadastro}
                    </p>
                  )}
                </form>
              )}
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
        </main>
      )}
    </div>
  );
}

export default App;