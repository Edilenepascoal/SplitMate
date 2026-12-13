import AddFriendForm from "./components/AddFriendForm";
import Bill from "./components/Bill";
import { formatCVE } from "./components/Friend";
import Friends from "./components/Friends";
import { useFriends } from "./context/FriendsContext";
import "./styles/App.css";

function Logo() {
    return (
        <svg width="26" height="22" viewBox="0 0 26 22" aria-hidden="true">
            <path d="M0 22 L8 4 L13 13 L18 4 L26 22 Z" fill="#8ee3d6" />
            <path d="M8 22 L13 13 L18 22 Z" fill="#0b2333" />
        </svg>
    );
}

function Welcome() {
    return (
        <section className="welcome" aria-live="polite">
            <span className="welcome__icon" aria-hidden="true">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 2v20l2-1.5L9 22l2-1.5L13 22l2-1.5L17 22l2-1.5V2l-2 1.5L15 2l-2 1.5L11 2 9 3.5 7 2 5 3.5Z" />
                    <path d="M9 8h6M9 12h6M9 16h4" />
                </svg>
            </span>
            <h2>Está na hora de dividir!</h2>
            <p>Escolhe um amigo para acertarem as contas ou adiciona alguém à tua lista.</p>
            <p className="eyebrow eyebrow--light">Simples · Justo · Sem dramas</p>
        </section>
    );
}

export default function App() {
    const { state, selectedFriend } = useFriends();

    // Totais derivados da lista — não são guardados no estado.
    const owed = state.friends.reduce((s, f) => (f.balance > 0 ? s + f.balance : s), 0);
    const owing = state.friends.reduce((s, f) => (f.balance < 0 ? s - f.balance : s), 0);
    const net = owed - owing;

    let rightPanel;
    if (state.panel === "add") rightPanel = <AddFriendForm />;
    else if (state.panel === "bill" && selectedFriend) rightPanel = <Bill key={selectedFriend.id} friend={selectedFriend} />;
    else rightPanel = <Welcome />;

    return (
        <div className="app">
            <div className="hero-bg" aria-hidden="true" />

            <header className="topbar container">
                <span className="brand">
                    <Logo /> SplitMate
                </span>
                <span className="topbar__tagline">As contas dividem-se. As amizades não.</span>
            </header>

            <section className="hero container">
                <div className="hero__text">
                    <p className="eyebrow eyebrow--light">Contas claras · Amizades tranquilas</p>
                    <h1>
                        Divide a conta.
                        <br />
                        <span className="accent">Mantém a amizade.</span>
                    </h1>
                    <p className="hero__lead">
                        Regista despesas partilhadas, indica quem pagou e o SplitMate calcula quanto cada um deve pagar ou receber.
                    </p>
                </div>

                <div className="totals" aria-label="Resumo dos saldos">
                    <p className="totals__label">Saldo total com os amigos</p>
                    <p className="totals__net">
                        {net < 0 ? "−" : net > 0 ? "+" : ""}
                        {formatCVE(net)}
                    </p>
                    <div className="totals__grid">
                        <div className="totals__box">
                            <span>Deves</span>
                            <strong className="tone--negative-light">{formatCVE(owing)}</strong>
                        </div>
                        <div className="totals__box">
                            <span>Devem-te</span>
                            <strong className="tone--positive-light">{formatCVE(owed)}</strong>
                        </div>
                    </div>
                </div>
            </section>

            <main className={`layout container ${state.panel !== "none" ? "layout--panel-open" : ""}`}>
                <Friends />
                <div className="layout__right">{rightPanel}</div>
            </main>

            <footer className="footer">
                <div className="container footer__inner">
                    <span>SplitMate · Feito para partilhar</span>
                    <span>Valores em CVE</span>
                </div>
            </footer>
        </div>
    );
}