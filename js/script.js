/* Menu mobile */

const cabecalho = document.querySelector(".cabecalho");
const menuBotao = document.querySelector(".menu-botao");

if (menuBotao) {
	menuBotao.addEventListener("click", () => {
		const aberto = cabecalho.classList.toggle("menu-aberto");
		menuBotao.setAttribute("aria-expanded", aberto);
		menuBotao.setAttribute("aria-label", aberto ? "Fechar menu" : "Abrir menu");
	});
}

/* Toca uma música por vez e destaca a que está tocando */

const audios = document.querySelectorAll("audio");

audios.forEach((audio) => {
	const card = audio.closest(".musica");

	audio.addEventListener("play", () => {
		audios.forEach((outro) => {
			if (outro !== audio) outro.pause();
		});
		if (card) card.classList.add("tocando");
	});

	audio.addEventListener("pause", () => {
		if (card) card.classList.remove("tocando");
	});
});

/* Player próprio: troca o player nativo por botão, barra de progresso e tempo */

const formatarTempo = (segundos) => {
	if (!isFinite(segundos)) return "--:--";
	const minutos = Math.floor(segundos / 60);
	return `${minutos}:${String(Math.floor(segundos % 60)).padStart(2, "0")}`;
};

document.querySelectorAll(".musica").forEach((card) => {
	const audio = card.querySelector("audio");
	const titulo = card.querySelector("h3").firstChild.textContent.trim();

	audio.controls = false;
	card.classList.add("com-player");

	const botao = document.createElement("button");
	botao.type = "button";
	botao.className = "player-botao";
	botao.setAttribute("aria-label", `Tocar ${titulo}`);
	botao.innerHTML = `
		<svg class="icone-play" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg>
		<svg class="icone-pausa" viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>
	`;

	const barra = document.createElement("div");
	barra.className = "player-barra";
	barra.innerHTML = `
		<input class="player-progresso" type="range" min="0" max="1000" value="0" step="1" disabled aria-label="Posição em ${titulo}">
		<span class="player-tempo">0:00</span>
	`;

	const progresso = barra.querySelector(".player-progresso");
	const tempo = barra.querySelector(".player-tempo");

	card.prepend(botao);
	card.append(barra);

	const atualizar = () => {
		const porcentagem = audio.duration ? (audio.currentTime / audio.duration) * 100 : 0;
		progresso.value = porcentagem * 10;
		progresso.style.setProperty("--progresso", `${porcentagem}%`);
		tempo.textContent = audio.duration
			? `${formatarTempo(audio.currentTime)} / ${formatarTempo(audio.duration)}`
			: formatarTempo(audio.currentTime);
	};

	botao.addEventListener("click", () => {
		if (audio.paused) audio.play();
		else audio.pause();
	});

	audio.addEventListener("play", () => botao.setAttribute("aria-label", `Pausar ${titulo}`));
	audio.addEventListener("pause", () => botao.setAttribute("aria-label", `Tocar ${titulo}`));
	audio.addEventListener("waiting", () => card.classList.add("carregando"));
	audio.addEventListener("playing", () => card.classList.remove("carregando"));
	audio.addEventListener("loadedmetadata", () => {
		progresso.disabled = false;
		atualizar();
	});
	audio.addEventListener("timeupdate", atualizar);
	audio.addEventListener("ended", () => {
		audio.currentTime = 0;
		atualizar();
	});

	progresso.addEventListener("input", () => {
		if (audio.duration) {
			audio.currentTime = (progresso.value / 1000) * audio.duration;
			atualizar();
		}
	});
});

/* Busca na página de músicas */

const busca = document.querySelector("#busca-musica");

if (busca) {
	const musicas = document.querySelectorAll(".musicas .musica");
	const semResultados = document.querySelector(".sem-resultados");

	// Ignora acentos e maiúsculas: "prece a nossa" encontra "Prece à Nossa Senhora"
	const normalizar = (texto) =>
		texto.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

	busca.addEventListener("input", () => {
		const termo = normalizar(busca.value.trim());
		let visiveis = 0;

		musicas.forEach((musica) => {
			const mostrar = normalizar(musica.textContent).includes(termo);
			musica.hidden = !mostrar;
			if (mostrar) visiveis++;
		});

		semResultados.hidden = visiveis > 0;
	});
}

/* Idade calculada a partir da data de nascimento */

document.querySelectorAll("[data-nascimento]").forEach((elemento) => {
	const [ano, mes, dia] = elemento.dataset.nascimento.split("-").map(Number);
	const hoje = new Date();
	let idade = hoje.getFullYear() - ano;

	// Ainda não fez aniversário este ano
	if (hoje.getMonth() + 1 < mes || (hoje.getMonth() + 1 === mes && hoje.getDate() < dia)) {
		idade--;
	}

	elemento.textContent = idade;
});

/* Visualizador de fotos: abre a foto grande ao clicar */

const fotos = [...document.querySelectorAll(".galeria .foto")];

if (fotos.length && window.HTMLDialogElement) {
	const visualizador = document.createElement("dialog");
	visualizador.className = "visualizador";
	visualizador.setAttribute("aria-label", "Visualizador de fotos");
	visualizador.innerHTML = `
		<figure>
			<img src="" alt="">
			<figcaption><span class="visualizador-legenda"></span><span class="visualizador-contador"></span></figcaption>
		</figure>
		<button class="visualizador-fechar" type="button" aria-label="Fechar">✕</button>
		<button class="visualizador-anterior" type="button" aria-label="Foto anterior">‹</button>
		<button class="visualizador-proxima" type="button" aria-label="Próxima foto">›</button>
	`;
	document.body.append(visualizador);

	const imagem = visualizador.querySelector("img");
	const legenda = visualizador.querySelector(".visualizador-legenda");
	const contador = visualizador.querySelector(".visualizador-contador");
	let atual = 0;

	const mostrar = (indice) => {
		atual = (indice + fotos.length) % fotos.length;
		const foto = fotos[atual].querySelector("img");
		imagem.src = foto.src;
		imagem.alt = foto.alt;
		legenda.textContent = fotos[atual].querySelector("figcaption").textContent;
		contador.textContent = `${atual + 1} de ${fotos.length}`;
	};

	fotos.forEach((figura, indice) => {
		const img = figura.querySelector("img");
		img.setAttribute("role", "button");
		img.tabIndex = 0;

		const abrir = () => {
			mostrar(indice);
			visualizador.showModal();
		};

		img.addEventListener("click", abrir);
		img.addEventListener("keydown", (evento) => {
			if (evento.key === "Enter" || evento.key === " ") {
				evento.preventDefault();
				abrir();
			}
		});
	});

	visualizador.querySelector(".visualizador-fechar").addEventListener("click", () => visualizador.close());
	visualizador.querySelector(".visualizador-anterior").addEventListener("click", () => mostrar(atual - 1));
	visualizador.querySelector(".visualizador-proxima").addEventListener("click", () => mostrar(atual + 1));

	visualizador.addEventListener("keydown", (evento) => {
		if (evento.key === "ArrowLeft") mostrar(atual - 1);
		if (evento.key === "ArrowRight") mostrar(atual + 1);
	});

	// Clicar no fundo escuro (fora da foto e dos botões) fecha
	visualizador.addEventListener("click", (evento) => {
		if (evento.target === visualizador) visualizador.close();
	});

	// Ao fechar, o foco volta para a foto que estava aberta
	visualizador.addEventListener("close", () => fotos[atual].querySelector("img").focus());
}
