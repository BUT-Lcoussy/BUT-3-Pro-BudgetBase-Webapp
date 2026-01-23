// src/pages/AdminUsersPage.jsx
import React, { useState, useEffect, useCallback } from "react";
import { useAuth } from "../contexts/AuthContext";
import Notification from "../components/Notification";
import { Link } from "react-router-dom";

export default function AdminUsersPage() {
  const { authFetch, user } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState(null);

  // État pour l'édition
  const [editingId, setEditingId] = useState(null); 
  const [formData, setFormData] = useState({ username: "", password: "", email: "", role: "member" });

  const fetchUsers = useCallback(async () => {
    try {
      const res = await authFetch("/api/v1/admin/users");
      if (res.ok) {
        const data = await res.json();
        setUsers(data.users);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [authFetch]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  // Préparer le formulaire pour la modification
  const handleEditClick = (u) => {
    setEditingId(u.id);
    setFormData({
        username: u.username,
        email: u.email,
        role: u.role,
        password: "" // On laisse vide pour ne pas afficher le hash
    });
    setNotification(null);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setFormData({ username: "", password: "", email: "", role: "member" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      let url = "/api/v1/admin/users";
      let method = "POST";
      let payload = { ...formData };

      // LOGIQUE CRITIQUE DE RÉCUPÉRATION DU MOT DE PASSE
      if (editingId) {
        url = `/api/v1/admin/users/${editingId}`; // Si votre route est PUT /users/:id
        method = "PUT"; // ou PATCH selon votre backend

        // Si le mot de passe est vide, on va chercher l'ancien hash dans la liste users
        if (!payload.password) {
            const originalUser = users.find(u => u.id === editingId);
            if (originalUser && originalUser.password) {
                payload.password = originalUser.password; // On renvoie le HASH existant
            }
        }
      }

      const res = await authFetch(url, {
        method: method,
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("Erreur opération");
      
      setNotification(editingId ? "Utilisateur mis à jour !" : "Utilisateur créé !");
      handleCancelEdit();
      fetchUsers();
    } catch (e) {
      setNotification("Erreur : " + e.message);
    }
  };

  const handleDelete = async (id) => {
    // if(!window.confirm("Supprimer ?")) return;
    try {
        await authFetch(`/api/v1/admin/users/${id}`, { method: "DELETE" });
        setUsers(users.filter(u => u.id !== id));
    } catch(e) { alert("Erreur"); }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-10">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-10">
            <h1 className="text-3xl font-bold text-slate-800">Administration</h1>
            <Link to="/" className="text-indigo-600 hover:underline">Accueil</Link>
        </div>

        {notification && <div className="mb-6"><Notification message={notification} /></div>}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Formulaire Intelligent (Création / Edition) */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 h-fit">
                <h2 className="text-xl font-bold text-slate-800 mb-4">
                    {editingId ? "Modifier Utilisateur" : "Nouveau Membre"}
                </h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="text-xs font-bold text-slate-500 uppercase">Username</label>
                        <input type="text" required className="w-full p-2 border rounded-lg" 
                            value={formData.username} onChange={e => setFormData({...formData, username: e.target.value})} />
                    </div>
                    <div>
                        <label className="text-xs font-bold text-slate-500 uppercase">Email</label>
                        <input type="email" required className="w-full p-2 border rounded-lg" 
                            value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
                    </div>
                    <div>
                        <label className="text-xs font-bold text-slate-500 uppercase">Rôle</label>
                        <select className="w-full p-2 border rounded-lg bg-white"
                            value={formData.role} onChange={e => setFormData({...formData, role: e.target.value})}>
                            <option value="member">Utilisateur</option>
                            <option value="admin">Administrateur</option>
                        </select>
                    </div>
                    <div>
                        <label className="text-xs font-bold text-slate-500 uppercase">
                            Mot de passe {editingId && "(Laisser vide pour conserver)"}
                        </label>
                        <input type="password" 
                             required={!editingId} // Obligatoire seulement en création
                             className="w-full p-2 border rounded-lg" 
                             value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} />
                    </div>
                    
                    <div className="flex gap-2">
                        <button type="submit" className="flex-1 py-2 bg-slate-800 text-white rounded-lg font-bold hover:bg-slate-700">
                            {editingId ? "Mettre à jour" : "Créer"}
                        </button>
                        {editingId && (
                            <button type="button" onClick={handleCancelEdit} className="px-4 py-2 bg-slate-200 text-slate-600 rounded-lg font-bold">
                                Annuler
                            </button>
                        )}
                    </div>
                </form>
            </div>

            {/* Liste */}
            <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                        <tr>
                            <th className="px-6 py-3">Utilisateur</th>
                            <th className="px-6 py-3">Rôle</th>
                            <th className="px-6 py-3 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {users.map(u => (
                            <tr key={u.id} className="hover:bg-slate-50">
                                <td className="px-6 py-4">
                                    <div className="font-bold text-slate-700">{u.username}</div>
                                    <div className="text-xs text-slate-400">{u.email}</div>
                                </td>
                                <td className="px-6 py-4">
                                    <span className={`px-2 py-1 rounded-full text-xs font-bold ${u.role === 'admin' ? "bg-purple-100 text-purple-700" : "bg-green-100 text-green-700"}`}>
                                        {u.role}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-right space-x-2">
                                    <button onClick={() => handleEditClick(u)} className="text-indigo-600 font-bold text-sm">Editer</button>
                                    {u.username !== user?.username && (
                                        <button onClick={() => handleDelete(u.id)} className="text-red-400 hover:text-red-600 text-sm">Supprimer</button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
      </div>
    </div>
  );
}