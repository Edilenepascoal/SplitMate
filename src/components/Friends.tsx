import { useFriends } from "../context/FriendsContext";
import Friend from "./Friend";

export default function Friends() {
    const { state, openAddForm, closePanel } = useFriends();
    const { friends, panel } = state;
    const addOpen = panel === "add";

    return (
        <aside className="card friends" aria-labelledby="friends-title">
            <p className="eyebrow">A tua equipa</p>
            <div className="friends__header">
                <h2 id="friends-title">Os teus amigos</h2>
                <span className="pill">
                    {friends.length} {friends.length === 1 ? "amigo" : "amigos"}
                </span>
            </div>

            {friends.length === 0 ? (
                <p className="friends__empty">Ainda não tens amigos na lista. Adiciona o primeiro!</p>
            ) : (
                <ul className="friends__list">
                    {friends.map((friend) => (
                        <Friend key={friend.id} friend={friend} />
                    ))}
                </ul>
            )}

            {addOpen ? (
                <button type="button" className="btn btn--dark btn--block" onClick={closePanel}>
                    Fechar formulário
                </button>
            ) : (
                <button type="button" className="btn btn--dashed btn--block" onClick={openAddForm}>
                    + Adicionar amigo
                </button>
            )}

            <p className="friends__footnote">Partilhar momentos, não preocupações.</p>
        </aside>
    );
}