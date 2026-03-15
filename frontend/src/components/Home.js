import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

const Home = () => {
  const [users, setUsers] = useState([]);
  const [notes, setNotes] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  // Kiểm tra đăng nhập bằng token
  const token = localStorage.getItem('token');
  const isLoggedIn = !!token;

  useEffect(() => {
    const fetchData = async () => {
      try {
        const config = token
          ? { headers: { Authorization: `Bearer ${token}` } }
          : {};

        const [usersRes, notesRes] = await Promise.all([
          axios.get('http://localhost:5000/api/users', config),
          axios.get('http://localhost:5000/api/notes', config),
        ]);

        // Nếu chưa đăng nhập, lọc chỉ còn các item active
        const visibleUsers = isLoggedIn
          ? usersRes.data
          : usersRes.data.filter((user) => user.isActive);

        const visibleNotes = isLoggedIn
          ? notesRes.data
          : notesRes.data.filter((note) => note.isActive);

        setUsers(visibleUsers);
        setNotes(visibleNotes);
      } catch (err) {
        setError('Unable to load public data.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [token, isLoggedIn]);

  if (loading) return <p>Loading...</p>;

  return (
    <div>
      <h2>Welcome to Note Management</h2>
      <p className="lead">
        {isLoggedIn
          ? 'Here are your notes and users.'
          : (
            <>
              This is a public view showcasing all active users and notes. You can{' '}
              <Link to="/login">login</Link> to manage your own notes and users.
            </>
          )}
      </p>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="row">
        {/* Users */}
        <div className="col-md-6">
          <h3>Users</h3>
          {users.length === 0 ? (
            <p>No users found.</p>
          ) : (
            <ul className="list-group">
              {users.map((user) => (
                <li key={user._id} className="list-group-item">
                  {user.username}
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Notes */}
        <div className="col-md-6">
          <h3>Notes</h3>
          {notes.length === 0 ? (
            <p>No notes found.</p>
          ) : (
            <ul className="list-group">
              {notes.map((note) => (
                <li key={note._id} className="list-group-item">
                  <strong>{note.title}</strong>
                  <div>{note.content}</div>
                  <small className="text-muted">
                    by {note.user?.username || 'unknown'}
                  </small>
                  <div className="mt-1">
                    <Link
                      to={`/notes/${note._id}`}
                      className="btn btn-primary btn-sm"
                    >
                      Xem chi tiết
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

export default Home;