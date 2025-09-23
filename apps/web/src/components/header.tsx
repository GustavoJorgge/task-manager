import { Bell, Plus } from "@phosphor-icons/react";

export default function Header() {
  return (
    <header className="w-full bg-white border-b border-gray-100 px-8 py-3 flex items-center justify-between shadow-sm">
      {/* Logo e subtítulo */}
      <div className="flex items-center justify-center gap-4">
        <span className="text-2xl font-bold text-gray-200">Task Manager</span>
        <span className="text-gray-300 text-sm">
          Collaborative Task Management
        </span>
      </div>
      {/* Ações à direita */}
      <div className="flex items-center gap-6">
        <button className="flex items-center gap-2 bg-blue-500 hover:bg-blue-600 text-white font-semibold px-6 py-2 rounded-xl shadow transition">
          <Plus size={20} weight="bold" />
          New Task
        </button>
        <div className="relative">
          <Bell size={26} className="text-gray-500" />
          <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center">
            3
          </span>
        </div>
        <span className="bg-blue-100 text-blue-500 font-bold rounded-full w-10 h-10 flex items-center justify-center text-base select-none">
          AD
        </span>
      </div>
    </header>
  );
}
