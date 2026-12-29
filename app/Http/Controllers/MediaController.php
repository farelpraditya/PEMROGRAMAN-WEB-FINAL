<?php

namespace App\Http\Controllers;

use App\Http\Resources\MediaResource;
use App\Models\Media;
use Illuminate\Http\Request;

class MediaController extends Controller
{
    public function index(Request $request)
    {
        $query = Media::query()
            ->withCount('users')
            ->search($request->query('search'))
            ->ofCategory($request->query('category'));

        $request->query('sort') === 'latest'
            ? $query->latest('id')
            : $query->orderBy('title');

        return MediaResource::collection($query->paginate(10));
    }

    public function show(Media $media)
    {
        $media->loadCount('users');

        return new MediaResource($media);
    }
}
