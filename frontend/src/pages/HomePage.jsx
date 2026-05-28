// src/pages/HomePage.jsx
import { Link } from "react-router-dom";

export function HomePage() {
  const features = [
    { icon: "🪙", title: "95% до авторів", desc: "Смарт-контракт автоматично відправляє 95% доходу без посередників." },
    { icon: "⚡", title: "Швидкі платежі", desc: "Транзакції за секунди. Кошти приходять напряму на гаманець автора." },
    { icon: "🔒", title: "Без цензури",    desc: "Контракт на блокчейні. Ніхто не може заблокувати платежі." },
    { icon: "📊", title: "Повна прозорість", desc: "Всі транзакції видно у блокчейні. Нічого не приховано." },
  ];

  return (
    <div>
      <section className="py-16 text-center">
        <div className="inline-flex items-center gap-2 bg-violet-500/10 border border-violet-500/20 text-violet-300 text-xs px-3 py-1.5 rounded-full mb-5">
          <span className="w-1.5 h-1.5 bg-violet-400 rounded-full animate-pulse" />
          Powered by Blockchain
        </div>
        <h1 className="text-4xl md:text-5xl font-bold text-white mb-4 leading-tight">
          Підтримай улюбленого автора<br />
          <span className="text-violet-400">напряму через блокчейн</span>
        </h1>
        <p className="text-gray-400 text-base max-w-md mx-auto mb-8 leading-relaxed">
          Без посередників. 95% твоєї підтримки йде автору. Повна прозорість на блокчейні.
        </p>
        <div className="flex flex-wrap gap-3 justify-center">
          <Link to="/explore" className="px-6 py-3 bg-violet-600 hover:bg-violet-500 text-white rounded-xl font-medium text-sm transition-colors">
            Знайти авторів →
          </Link>
          <Link to="/register" className="px-6 py-3 border border-white/15 hover:bg-white/5 text-white rounded-xl font-medium text-sm transition-colors">
            Стати автором
          </Link>
        </div>
      </section>

      <div className="grid md:grid-cols-2 gap-3 mb-14">
        {features.map(({ icon, title, desc }) => (
          <div key={title} className="bg-white/3 border border-white/8 rounded-xl p-5 hover:border-violet-500/30 transition-colors">
            <div className="text-xl mb-2">{icon}</div>
            <h3 className="font-semibold text-white text-sm mb-1">{title}</h3>
            <p className="text-xs text-gray-400 leading-relaxed">{desc}</p>
          </div>
        ))}
      </div>

      <div className="mb-14">
        <h2 className="text-xl font-bold text-white text-center mb-8">Як це працює</h2>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            ["01", "Автор реєструється", "Підключає гаманець, реєструє хендл, створює тири підтримки."],
            ["02", "Фан підтримує",   "Відправляє ETH через MetaMask напряму через смарт-контракт."],
            ["03", "Автор отримує кошти", "95% накопичується на контракті. Вивід одним кліком у будь-який час."],
          ].map(([step, title, desc]) => (
            <div key={step}>
              <div className="text-5xl font-black text-white/5 leading-none mb-1">{step}</div>
              <h3 className="font-semibold text-white text-sm mb-1 -mt-3">{title}</h3>
              <p className="text-xs text-gray-400 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
