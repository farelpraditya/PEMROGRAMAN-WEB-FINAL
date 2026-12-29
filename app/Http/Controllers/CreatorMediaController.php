<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreMediaRequest;
use App\Http\Resources\MediaResource;
use App\Models\Media;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class CreatorMediaController extends Controller
{
    public function index(Request $request)
    {
        $media = Media::query()
            ->withCount('users')
            ->search($request->query('search'))
            ->ofCategory($request->query('category'))
            ->latest('id')
            ->paginate(10);

        return MediaResource::collection($media);
    }

    public function show(Media $media)
    {
        $media->loadCount('users');

        return new MediaResource($media);
    }

    public function store(StoreMediaRequest $request)
    {
        $data = $this->prepareData($request);

        $media = Media::create($data);

        return (new MediaResource($media))->response()->setStatusCode(201);
    }

    public function update(StoreMediaRequest $request, Media $media)
    {
        $data = $this->prepareData($request);

        if (isset($data['thumbnail_path']) && $media->thumbnail_path) {
            Storage::disk('public')->delete($media->thumbnail_path);
        }

        $media->update($data);

        return new MediaResource($media);
    }

    public function destroy(Media $media)
    {
        if ($media->thumbnail_path) {
            Storage::disk('public')->delete($media->thumbnail_path);
        }

        $media->delete();

        return response()->json(['message' => 'Media berhasil dihapus']);
    }

    private function prepareData(StoreMediaRequest $request): array
    {
        $data = $request->validated();
        unset($data['thumbnail']);

        if ($request->hasFile('thumbnail')) {
            $data['thumbnail_path'] = $request->file('thumbnail')->store('thumbnails', 'public');
        }

        return $data;
    }
}
