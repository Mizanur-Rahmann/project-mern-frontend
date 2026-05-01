import React, { useState, useEffect } from "react";
import {
  FiSearch,
  FiUser,
  FiUserX,
  FiUserCheck,
  FiMoreVertical,
} from "react-icons/fi";
import API from "../../utils/api";
import toast from "react-hot-toast";
import "./AdminUsers.css";
import "../../styles/admin-common.css";

const AdminUsers: React.FC = () => {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  const fetchUsers = async (q = search) => {
    setLoading(true);
    try {
      const { data } = await API.get(`/users?search=${q}&limit=50`);
      setUsers(data.users);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchUsers();
  }, []);

  const toggleActive = async (id: string, current: boolean, name: string) => {
    if (!window.confirm(`${current ? "Deactivate" : "Activate"} "${name}"?`))
      return;
    try {
      await API.put(`/users/${id}`, { isActive: !current });
      toast.success("Updated");
      fetchUsers();
    } catch {
      toast.error("Failed");
    }
  };

  const makeAdmin = async (id: string, name: string) => {
    if (!window.confirm(`Make "${name}" an admin?`)) return;
    try {
      await API.put(`/users/${id}`, { role: "admin" });
      toast.success("Role updated");
      fetchUsers();
    } catch {
      toast.error("Failed");
    }
  };

  const toggleMenu = (id: string) =>
    setOpenMenuId((prev) => (prev === id ? null : id));

  return (
    <div className="admin-users-new">
      <div className="page-header">
        <h1>Users</h1>
        <span className="total-badge">{users.length} users</span>
      </div>

      <div className="search-bar-card">
        <FiSearch />
        <input
          placeholder="Search by name or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && fetchUsers()}
        />
        <button onClick={() => fetchUsers()}>Search</button>
      </div>

      {loading ? (
        <div className="page-loader">
          <div className="spinner" />
        </div>
      ) : (
        <div className="users-grid">
          {users.length === 0 && <p className="no-data">No users found.</p>}
          {users.map((u) => (
            <div key={u._id} className="user-card">
              <div className="user-avatar-large">{u.name?.charAt(0)}</div>
              <div className="user-details">
                <h3>{u.name}</h3>
                <p className="email">{u.email}</p>
                <p className="phone">{u.phone || "—"}</p>
                <div className="user-meta">
                  <span
                    className={`badge ${u.role === "admin" ? "badge-primary" : "badge-info"}`}
                  >
                    {u.role}
                  </span>
                  <span
                    className={`badge ${u.isActive ? "badge-success" : "badge-danger"}`}
                  >
                    {u.isActive ? "Active" : "Inactive"}
                  </span>
                </div>
              </div>
              <div className="card-menu">
                <button className="icon-btn" onClick={() => toggleMenu(u._id)}>
                  <FiMoreVertical />
                </button>
                {openMenuId === u._id && (
                  <div className="dropdown-menu">
                    <button
                      onClick={() => {
                        toggleActive(u._id, u.isActive, u.name);
                        setOpenMenuId(null);
                      }}
                    >
                      {u.isActive ? <FiUserX /> : <FiUserCheck />}
                      {u.isActive ? "Deactivate" : "Activate"}
                    </button>
                    {u.role !== "admin" && (
                      <button
                        onClick={() => {
                          makeAdmin(u._id, u.name);
                          setOpenMenuId(null);
                        }}
                      >
                        <FiUser /> Make Admin
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminUsers;
