import { useEffect, useState } from 'react';
import { api } from './api.ts';

type Health = { status: string; database: string };

// TODO CANDIDATO: substitua a área abaixo pela Central de Leads.
// Implemente formulário, listagem, filtro, responsável, status e integração.
// Os tipos estão em shared/contracts.ts e o cliente HTTP em web/api.ts.
export default function App() {
  const [health, setHealth] = useState<'loading' | 'ok' | 'error'>('loading');
  const [message, setMessage] = useState('Verificando conexão com a API...');

  useEffect(() => {
    let active = true;
    api<Health>('/health')
      .then(() => {
        if (active) { setHealth('ok'); setMessage('API e PostgreSQL conectados.'); }
      })
      .catch((error: unknown) => {
        if (active) {
          setHealth('error');
          setMessage(error instanceof Error ? error.message : 'Não foi possível consultar a API.');
        }
      });
    return () => { active = false; };
  }, []);

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <img className="brand-logo" src="/dealertech-logo.png" alt="DealerTech" />
        <div className="sidebar-rule" />
        <span className="eyebrow">PROCESSO SELETIVO</span>
        <h2>Desafio<br />Full Stack</h2>
        <p>Uma pequena operação.<br />Uma entrega de ponta a ponta.</p>
        <div className="sidebar-note">REACT + TYPESCRIPT<br />NODE + POSTGRESQL</div>
      </aside>

      <main>
        <header className="topbar">
          <span>MINI CRM AUTOMOTIVO</span>
          <span className="badge">BASE DE AVALIAÇÃO</span>
        </header>

        <section className="welcome">
          <div className="section-number">01 / SEU PONTO DE PARTIDA</div>
          <h1>Central de Leads</h1>
          <p>O ambiente está preparado. Agora é sua vez de conectar interface, API e banco para transformar leads em um fluxo que funciona.</p>
          <div className={'health health-' + health} role="status">
            <span className="health-dot" />
            <span>{message}</span>
          </div>
        </section>

        <section className="task-grid" aria-label="Etapas da implementação">
          <article><span className="card-index">01</span><h3>Receber e organizar</h3><p>Cadastre leads, consulte os dados e atribua um vendedor responsável.</p></article>
          <article><span className="card-index">02</span><h3>Acompanhar atendimento</h3><p>Altere o status comercial e filtre a listagem com feedback claro.</p></article>
          <article><span className="card-index">03</span><h3>Integrar e recuperar</h3><p>Envie ao CRM simulado, registre tentativas e permita uma nova tentativa após falha.</p></article>
        </section>

        <section className="work-area">
          <div className="placeholder-icon" aria-hidden="true">+</div>
          <h2>Sua interface começa aqui</h2>
          <p>Esta tela é uma base visual. Os formulários, a lista de leads e as ações serão desenvolvidos por você.</p>
          <span>Consulte o enunciado e os pontos TODO CANDIDATO.</span>
        </section>

        <footer>Dados fictícios · Ambiente local · IA permitida com responsabilidade pelo resultado</footer>
      </main>
    </div>
  );
}
