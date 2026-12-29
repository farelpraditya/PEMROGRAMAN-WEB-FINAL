<?php

namespace App\Http\Controllers;

use App\Http\Requests\AddToCollectionRequest;
use App\Http\Resources\MediaResource;
use App\Http\Resources\UserResource;
use App\Models\Media;
use App\Models\User;
use Illuminate\Http\Exceptions\HttpResponseException;

class UserController extends Controller
{

    public function index()
{
    $users = User::with('media')->withCount('media')->paginate(10);

    return UserResource::collection($users);
}

    public function show(User $user)
    {
        $user->load('media')->loadCount('media');

        return new UserResource($user);
    }

    public function collection(User $user)
    {
        $this->ensureOwner($user);

        return MediaResource::collection($user->media()->orderBy('title')->get());
    }

    public function addToCollection(AddToCollectionRequest $request, User $user)
    {
        $this->ensureOwner($user);

        $mediaId = $request->validated()['media_id'];

        if ($user->media()->where('media.id', $mediaId)->exists()) {
            return response()->json(['message' => 'Media sudah ada di koleksi'], 409);
        }

        $user->media()->attach($mediaId);

        return response()->json([
            'message' => 'Media berhasil ditambahkan ke koleksi',
            'data' => new MediaResource(Media::find($mediaId)),
        ], 201);
    }

    public function removeFromCollection(User $user, Media $media)
    {
        $this->ensureOwner($user);

        if (! $user->media()->where('media.id', $media->id)->exists()) {
            return response()->json(['message' => 'Media tidak ada di koleksi pengguna'], 404);
        }

        $user->media()->detach($media->id);

        return response()->json(['message' => 'Media berhasil dihapus dari koleksi']);
    }

    /**
     * Koleksi hanya boleh dikelola oleh pemiliknya sendiri.
     */
    private function ensureOwner(User $user): void
    {
        if (auth('api')->id() !== $user->id) {
            throw new HttpResponseException(response()->json([
                'message' => 'Forbidden. Anda hanya dapat mengelola koleksi milik sendiri',
            ], 403));
        }
    }
}
