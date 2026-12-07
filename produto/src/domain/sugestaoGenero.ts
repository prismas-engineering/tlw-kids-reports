// Sugestão de gênero pelo primeiro nome, só para agilizar o cadastro: a coordenação confere e confirma.
// Nome ambíguo ou desconhecido não recebe sugestão.

import { semAcentos } from "./checagens";

const FEMININOS = `alice sophia sofia helena valentina laura isabella isabela manuela julia heloisa luiza lorena livia giovanna
beatriz cecilia eloa lara isadora mariana emanuelly melissa yasmin isabelly lavinia esther ester sarah sara elisa antonella
rafaela liz marina nicole maite isis alicia luna rebeca agatha letícia leticia maria gabriela catarina clara vitoria olivia
emilly milena bianca larissa mirella allana clarice pietra maya lais ayla eduarda mariah stella ana gabrielly sophie carolina
fernanda malu analu amanda aurora louise heloise joana luana antonia isabel bruna chloe nathaly nathalia natalia zoe zoey lis
flor jade nina bella duda manu mel camila camilla larah aline julie juliana luisa lorenna rayssa raissa ayla sayuri yumi
lunna maria-eduarda valentine vitoria-maria elena eva beatrice ingrid giulia giullia kamilly kemilly kiara lia mia mila
nathalie paula priscila raquel rosa sabrina sara tais thais vivian yara agnes ines iris lyz maitê bia teresa tereza clarinha
anna ana-clara maite emilia emily emilly estela estella hadassa helo hellen ivy julia kaylane kemily laila layla lavinya
liv lizandra lorrany maria-alice mariane melinda noemi rafa sophya stephany sthefany thalita valeria vanessa yasmim estrela betania`;

const MASCULINOS = `miguel arthur artur gael theo teo heitor ravi davi bernardo noah gabriel samuel pedro anthony antony isaac
benicio benjamin matheus mateus lucas joaquim nicolas nicholas lucca luca lorenzo henrique joao rafael henry murilo levi
guilherme vicente felipe filipe bryan brayan matteo bento pietro leonardo daniel gustavo enzo eduardo caio vitor victor
otavio antonio emanuel augusto thiago tiago bruno diego fernando rodrigo vinicius igor breno kaua erick eric ryan luan caua
yuri thomas tomas martin oliver calebe caleb asafe josue zion apollo icaro raul luiz luis jose francisco carlos rael
cauan davi-lucca dominic dominik enrico gabriel-henrique heitor-miguel joao-pedro kevin lian liam lorenzzo marcelo mario
max maximo mathias matias nathan natan otto paulo ricardo roberto rodolfo samuel-henrique sergio tito valentim vinicius
william wiliam yago iago yan ian joao-miguel jonas lucio marcos marco mauricio benjamim bernardo-henrique davi-luca
heitor joaquin nicollas rian ruan theodoro thomaz valentino vitor-hugo hugo arthur-miguel claudio adam`;

// Nomes usados para os dois gêneros: nunca sugerir.
const AMBIGUOS = new Set(
  "ariel sasha dani alex kim andrea jordan cris chris juli darcy jean noa rene michel nicola akira emanuele".split(/\s+/),
);

const normal = (s: string) => semAcentos(s).toLowerCase().trim();
const lista = (texto: string) => new Set(texto.split(/\s+/).filter(Boolean).map(normal));
const F = lista(FEMININOS);
const M = lista(MASCULINOS);
for (const n of AMBIGUOS) { F.delete(n); M.delete(n); }

export function sugerirGenero(nomeCompleto: string): "F" | "M" | null {
  const primeiro = normal(nomeCompleto.split(/\s+/)[0] ?? "");
  if (!primeiro || AMBIGUOS.has(primeiro)) return null;
  const f = F.has(primeiro);
  const m = M.has(primeiro);
  if (f !== m) return f ? "F" : "M";
  return null;
}
