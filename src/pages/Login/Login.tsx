import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TextInput, PasswordInput, Button } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import { useMutation } from '@tanstack/react-query';
import RawMango from '../../assets/image.png'
import axios from 'axios';
import './Login.css';

interface LoginInput {
  email: string;
  password: string;
}

interface LoginResponse {
  message: string;
  token: string;
}

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const loginMutation = useMutation({
    mutationFn: async ({ email, password }: LoginInput): Promise<LoginResponse> => {
      try {
        const response = await axios.post<LoginResponse>('https://gs-co-be.onrender.com/api/admin/login', {
          email,
          password,
        });
        return response.data;
      } catch (err: any) {
        // Axios wraps errors, so extract the message
        const message = err?.response?.data?.message || 'Login failed';
        throw new Error(message);
      }
    },
    onSuccess: (data) => {
      localStorage.setItem('adminToken', data.token);
      if (data.token) {
        showNotification({
          title: 'Success',
          message: 'Login successful!',
          color: 'green',
        });
        navigate('/products');
      }
    },
    onError: (error: Error) => {
      showNotification({
        title: 'Login Failed',
        message: error.message,
        color: 'red',
      });
    },
  });

  const handleLogin = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    loginMutation.mutate({ email, password });
  };

  return (
    <div className="admin-login-container">
      <div className="admin-login-left">
        <div style={{padding:"10rem"}}>
        <img
          src={RawMango}
          alt="Natural Food"
          className="natural-image"
          style={{borderRadius:"100%"}}
        />
        </div>
      </div>
      <div className="admin-login-right">
        <form onSubmit={handleLogin} className="login-form">
          <h2>Admin Login</h2>
          <TextInput
            // label="Email"
            value={email}
            onChange={(e) => setEmail(e.currentTarget.value)}
            placeholder="admin@example.com"
            required
          />
          <PasswordInput
            // label="Password"
            value={password}
            onChange={(e) => setPassword(e.currentTarget.value)}
            placeholder="Your password"
            required
            mt="md"
          />
          <Button
            type="submit"
            fullWidth
            mt="xl"
            style={{ background: "black"}}
            loading={loginMutation.isPending}
          >
            Login
          </Button>
        </form>
      </div>
    </div>
  );
}
