<?php

namespace App\Http\Controllers;

use App\Http\Requests\LoginRequest;
use App\Http\Requests\RegisterRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use PHPOpenSourceSaver\JWTAuth\JWTGuard;

class AuthController extends Controller
{
    public function register(RegisterRequest $request)
    {
        $user = User::create($request->only('name', 'email', 'password'));

        return response()->json([
            'message' => 'Registrasi berhasil',
            'data' => new UserResource($user->fresh()),
        ], 201);
    }

    public function login(LoginRequest $request)
    {
        $token = $this->guard()->attempt($request->only('email', 'password'));

        if (! $token) {
            return response()->json(['message' => 'Email atau password salah'], 401);
        }

        return response()->json([
            'message' => 'Login berhasil',
            'data' => new UserResource($this->guard()->user()),
            'token' => $token,
            'token_type' => 'bearer',
            'expires_in' => $this->guard()->getTTL() * 60,
        ]);
    }

    public function me()
    {
        return response()->json([
            'data' => new UserResource($this->guard()->user()),
        ]);
    }

    public function logout()
    {
        $this->guard()->logout();

        return response()->json(['message' => 'Logout berhasil, token sudah tidak berlaku']);
    }

    private function guard(): JWTGuard
    {
        /** @var JWTGuard */
        return auth('api');
    }
}
