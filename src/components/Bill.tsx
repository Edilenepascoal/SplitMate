import { FormEvent, useState } from "react";
import { useFriends } from "../context/FriendsContext";
import { balanceDelta } from "../reducer/friendsReducer";
import { Friend, Payer } from "../types";
import { balanceMessage, balanceTone, formatCVE } from "./Friend";

interface BillProps {
    friend: Friend;
}

/** Converte o texto do input num número; "" → NaN para distinguir "vazio" de 0. */
function toNumber(value: string): number {
    return value.trim() === "" ? NaN : Number(value);
}

/**
 * O App renderiza <Bill key={friend.id} />: ao mudar de amigo o componente é recriado
 * e os campos voltam ao estado inicial, sem precisar de useEffect para os limpar.
 */
export default function Bill({ friend }: BillProps) {
    const { splitBill, closePanel } = useFriends();

    // Estado local: só este formulário precisa destes valores.
    const [totalInput, setTotalInput] = useState("");
    const [userInput, setUserInput] = useState("");
    const [paidBy, setPaidBy] = useState<Payer>("user");

    const total = toNumber(totalInput);
    const userExpense = toNumber(userInput);
    // Derivado — não é estado: D_amigo = V_total − D_utilizador
    const friendExpense = Number.isFinite(total) && Number.isFinite(userExpense) ? total - userExpense : NaN;

    let error: string | null = null;
    if (totalInput !== "" && (!Number.isFinite(total) || total <= 0)) error = "O valor total tem de ser maior que zero.";
    else if (userInput !== "" && (!Number.isFinite(userExpense) || userExpense < 0)) error = "A tua despesa não pode ser negativa.";
    else if (Number.isFinite(total) && Number.isFinite(userExpense) && userExpense > total)
        error = "A tua despesa não pode ser superior ao total da conta.";

    const ready = error === null && Number.isFinite(friendExpense);
    const delta = ready ? balanceDelta({ total, userExpense, paidBy }) : 0;
    const newBalance = friend.balance + delta;

    function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        if (!ready) return;
        splitBill(friend.id, { total, userExpense, paidBy });
    }

    const name = friend.name;

    return (
        <section className="card panel" aria-labelledby="bill-title">
            <header className="panel__head panel__head--between">
                <div>
                    <p className="eyebrow">Dividir a conta</p>
                    <h2 id="bill-title">Vamos dividir a conta!</h2>
                    <p className="muted">
                        Tu e <strong>{name}</strong> — contas claras, amizade tranquila.
                    </p>
                </div>
                <button type="button" className="icon-btn" onClick={closePanel} aria-label="Fechar formulário">
                    ✕
                </button>
            </header>

            <form onSubmit={handleSubmit} noValidate>
                <div className="bill-grid">
                    <label className="field">
                        <span className="field__label">Valor total da conta</span>
                        <span className="input-wrap">
                            <input
                                className="input"
                                type="number"
                                inputMode="decimal"
                                min={0}
                                step="any"
                                value={totalInput}
                                onChange={(e) => setTotalInput(e.target.value)}
                                placeholder="0"
                                autoFocus
                            />
                            <span className="input-wrap__unit">CVE</span>
                        </span>
                    </label>

                    <label className="field">
                        <span className="field__label">A tua despesa</span>
                        <span className="input-wrap">
                            <input
                                className="input"
                                type="number"
                                inputMode="decimal"
                                min={0}
                                step="any"
                                value={userInput}
                                onChange={(e) => setUserInput(e.target.value)}
                                placeholder="0"
                            />
                            <span className="input-wrap__unit">CVE</span>
                        </span>
                    </label>

                    <label className="field">
                        <span className="field__label">Despesa de {name}</span>
                        <span className="input-wrap">
                            <input
                                className="input input--readonly"
                                type="text"
                                value={Number.isFinite(friendExpense) && friendExpense >= 0 ? friendExpense.toLocaleString("pt-PT") : ""}
                                readOnly
                                tabIndex={-1}
                                placeholder="—"
                            />
                            <span className="input-wrap__unit">CVE</span>
                        </span>
                        <span className="field__hint">Calculado: total − a tua despesa</span>
                    </label>

                    <label className="field">
                        <span className="field__label">Quem pagou a conta?</span>
                        <select className="input select" value={paidBy} onChange={(e) => setPaidBy(e.target.value as Payer)}>
                            <option value="user">Eu paguei</option>
                            <option value="friend">{name} pagou</option>
                        </select>
                    </label>
                </div>

                {error && (
                    <p className="alert alert--error" role="alert">
                        {error}
                    </p>
                )}

                {ready && (
                    <dl className="summary" aria-live="polite">
                        <div><dt>Total da conta</dt><dd>{formatCVE(total)}</dd></div>
                        <div><dt>A tua parte</dt><dd>{formatCVE(userExpense)}</dd></div>
                        <div><dt>Parte de {name}</dt><dd>{formatCVE(friendExpense)}</dd></div>
                        <hr />
                        <div>
                            <dt>Resultado</dt>
                            <dd className={`tone--${balanceTone(delta)}`}>{balanceMessage(name, delta).replace(/\.$/, "")}</dd>
                        </div>
                        <div>
                            <dt>Novo saldo com {name}</dt>
                            <dd className="summary__strong">{balanceMessage(name, newBalance).replace(/\.$/, "")}</dd>
                        </div>
                    </dl>
                )}

                <button type="submit" className="btn btn--primary btn--block btn--lg" disabled={!ready}>
                    Confirmar divisão <span aria-hidden="true">→</span>
                </button>
                <p className="panel__foot">Valores negativos ou despesas acima do total não são aceites.</p>
            </form>
        </section>
    );
}