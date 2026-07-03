const input = document.querySelector("#codigo-embalador");
const select = document.querySelector("#modalidade");
const button = document.querySelector("#btn-registrar");
const listaEntregas = document.querySelector("#lista-entregas");
const statusBanco = document.querySelector("#status-banco");

const novoCodigo = document.querySelector("#novo-codigo");
const novoNome = document.querySelector("#novo-nome");
const btnCadastrar = document.querySelector("#btn-cadastrar");
const listaEmbaladores = document.querySelector("#lista-embaladores");
const btnAtualizarHistorico = document.querySelector("#btn-atualizar-historico");
const listaHistorico = document.querySelector("#lista-historico");

const supabaseConfigurado =
    window.SUPABASE_URL &&
    window.SUPABASE_ANON_KEY &&
    !window.SUPABASE_URL.includes("COLE_AQUI") &&
    !window.SUPABASE_ANON_KEY.includes("COLE_AQUI");

const db = supabaseConfigurado
    ? supabase.createClient(window.SUPABASE_URL, window.SUPABASE_ANON_KEY)
    : null;

let embaladores = {};
let entregas = {};

button.addEventListener("click", registrar);
btnCadastrar.addEventListener("click", cadastrarEmbalador);
btnAtualizarHistorico.addEventListener("click", carregarHistorico);
input.addEventListener("keyup", (event) => {
    if (event.key === "Enter") registrar();
});

iniciarSistema();
setInterval(mostrarEntregas, 1000);

async function iniciarSistema() {
    if (!db) {
        statusBanco.textContent = "Configure o Supabase no arquivo config.js.";
        statusBanco.className = "status erro";
        return;
    }

    statusBanco.textContent = "Banco de dados conectado.";
    statusBanco.className = "status sucesso";

    await carregarEmbaladores();
    await carregarEntregasEmAndamento();
    await carregarHistorico();
    input.focus();
}

async function carregarEmbaladores() {
    const { data, error } = await db
        .from("embaladores")
        .select("codigo, nome")
        .order("codigo", { ascending: true });

    if (error) {
        alert("Erro ao carregar embaladores: " + error.message);
        return;
    }

    embaladores = {};
    data.forEach((item) => {
        embaladores[item.codigo] = item.nome;
    });

    mostrarEmbaladores();
}

async function carregarEntregasEmAndamento() {
    const { data, error } = await db
        .from("entregas")
        .select("id, codigo, nome, modalidade, saida")
        .is("retorno", null)
        .order("saida", { ascending: true });

    if (error) {
        alert("Erro ao carregar entregas: " + error.message);
        return;
    }

    entregas = {};
    data.forEach((entrega) => {
        entregas[entrega.codigo] = {
            id: entrega.id,
            nome: entrega.nome,
            modalidade: entrega.modalidade,
            saida: new Date(entrega.saida)
        };
    });

    mostrarEntregas();
}

async function registrar() {
    if (!db) {
        alert("Configure o Supabase no arquivo config.js antes de usar o sistema.");
        return;
    }

    const codigo = input.value.trim();
    const modalidade = select.value;

    if (codigo === "") {
        alert("Digite o código.");
        return;
    }

    if (!embaladores[codigo]) {
        alert("Embalador não encontrado.");
        limparCampoCodigo();
        return;
    }

    const nome = embaladores[codigo];

    if (!entregas[codigo]) {
        const saida = new Date();
        const { data, error } = await db
            .from("entregas")
            .insert({
                codigo,
                nome,
                modalidade,
                saida: saida.toISOString()
            })
            .select("id")
            .single();

        if (error) {
            alert("Erro ao iniciar entrega: " + error.message);
            return;
        }

        entregas[codigo] = {
            id: data.id,
            nome,
            modalidade,
            saida
        };

        alert(nome + " saiu para " + modalidade);
    } else {
        const retorno = new Date();
        const saida = entregas[codigo].saida;
        const tempoSegundos = Math.floor((retorno - saida) / 1000);

        const { error } = await db
            .from("entregas")
            .update({
                retorno: retorno.toISOString(),
                tempo_segundos: tempoSegundos
            })
            .eq("id", entregas[codigo].id);

        if (error) {
            alert("Erro ao finalizar entrega: " + error.message);
            return;
        }

        alert(nome + " voltou.\nTempo: " + formatarTempo(tempoSegundos));
        delete entregas[codigo];
        await carregarHistorico();
    }

    limparCampoCodigo();
    mostrarEntregas();
}

function mostrarEntregas() {
    listaEntregas.innerHTML = "";

    const codigos = Object.keys(entregas);

    if (codigos.length === 0) {
        listaEntregas.innerHTML = "<p>Nenhuma entrega em andamento.</p>";
        return;
    }

    codigos.forEach((codigo) => {
        const entrega = entregas[codigo];
        const tempoSegundos = Math.floor((new Date() - entrega.saida) / 1000);

        listaEntregas.innerHTML += `
            <div class="entrega">
                <strong>${entrega.nome}</strong><br>
                Código: ${codigo}<br>
                Modalidade: ${entrega.modalidade}<br>
                Saída: ${formatarDataHora(entrega.saida)}<br>
                Tempo: ${formatarTempo(tempoSegundos)}
            </div>
        `;
    });
}

async function cadastrarEmbalador() {
    if (!db) {
        alert("Configure o Supabase no arquivo config.js antes de cadastrar.");
        return;
    }

    const codigo = novoCodigo.value.trim();
    const nome = novoNome.value.trim();

    if (codigo === "" || nome === "") {
        alert("Preencha todos os campos.");
        return;
    }

    if (embaladores[codigo]) {
        alert("Este código já está cadastrado.");
        return;
    }

    const { error } = await db
        .from("embaladores")
        .insert({ codigo, nome });

    if (error) {
        alert("Erro ao cadastrar embalador: " + error.message);
        return;
    }

    novoCodigo.value = "";
    novoNome.value = "";

    await carregarEmbaladores();
}

function mostrarEmbaladores() {
    listaEmbaladores.innerHTML = "";

    const codigos = Object.keys(embaladores);

    if (codigos.length === 0) {
        listaEmbaladores.innerHTML = "<p>Nenhum embalador cadastrado.</p>";
        return;
    }

    codigos.forEach((codigo) => {
        listaEmbaladores.innerHTML += `
            <div class="embalador-item">
                <span>${codigo} - ${embaladores[codigo]}</span>
                <button onclick="apagarEmbalador('${codigo}')">Excluir</button>
            </div>
        `;
    });
}

async function apagarEmbalador(codigo) {
    if (!db) {
        alert("Configure o Supabase no arquivo config.js antes de excluir.");
        return;
    }

    if (!confirm("Deseja realmente excluir " + embaladores[codigo] + "?")) {
        return;
    }

    const { error } = await db
        .from("embaladores")
        .delete()
        .eq("codigo", codigo);

    if (error) {
        alert("Erro ao excluir embalador: " + error.message);
        return;
    }

    delete embaladores[codigo];
    mostrarEmbaladores();
}

async function carregarHistorico() {
    if (!db) return;

    const { data, error } = await db
        .from("entregas")
        .select("codigo, nome, modalidade, saida, retorno, tempo_segundos")
        .not("retorno", "is", null)
        .order("retorno", { ascending: false })
        .limit(20);

    if (error) {
        listaHistorico.innerHTML = "<p>Erro ao carregar histórico.</p>";
        return;
    }

    if (data.length === 0) {
        listaHistorico.innerHTML = "<p>Nenhuma entrega finalizada ainda.</p>";
        return;
    }

    listaHistorico.innerHTML = data.map((entrega) => `
        <div class="historico-item">
            <strong>${entrega.nome}</strong> - ${entrega.modalidade}<br>
            Código: ${entrega.codigo}<br>
            Saída: ${formatarDataHora(new Date(entrega.saida))}<br>
            Retorno: ${formatarDataHora(new Date(entrega.retorno))}<br>
            Tempo: ${formatarTempo(entrega.tempo_segundos || 0)}
        </div>
    `).join("");
}

function limparCampoCodigo() {
    input.value = "";
    input.focus();
}

function formatarTempo(segundos) {
    const minutos = Math.floor(segundos / 60);
    const restoSegundos = segundos % 60;
    return minutos + "min " + restoSegundos + "s";
}

function formatarDataHora(data) {
    return data.toLocaleString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    });
}
