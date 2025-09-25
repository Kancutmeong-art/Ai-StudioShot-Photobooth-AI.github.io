
import React, { useState, useCallback } from 'react';
import { activityStyles } from './constants';
import { ActivityStyle, GeneratedImage } from './types';
import { generateStyledImage } from './services/geminiService';
import Spinner from './components/Spinner';
import ImageResult from './components/ImageResult';

export default function App() {
    const [originalImage, setOriginalImage] = useState<string | null>(null);
    const [originalImageMimeType, setOriginalImageMimeType] = useState('');
    const [generatedImages, setGeneratedImages] = useState<GeneratedImage[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [selectedActivity, setSelectedActivity] = useState<string>(activityStyles[0].name);
    const [selectedPrompt, setSelectedPrompt] = useState<string>(activityStyles[0].prompt);

    const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            setError('');
            const reader = new FileReader();
            reader.onloadend = () => {
                setOriginalImage(reader.result as string);
                setOriginalImageMimeType(file.type);
            };
            reader.onerror = () => {
                setError('Failed to read the image file. Please try again.');
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async () => {
        if (!originalImage) {
            setError('Please upload an image first.');
            return;
        }
        if (!selectedPrompt) {
            setError('Please select an activity style first.');
            return;
        }
        setIsLoading(true);
        setError('');

        try {
            const result = await generateStyledImage(originalImage, originalImageMimeType, selectedPrompt);
             if (result) {
                setGeneratedImages(prevImages => [...prevImages, { data: result, style: selectedActivity }]);
            } else {
                setError("Could not generate the image. The API may have returned an empty result. Please try a different image or style.");
            }
        } catch (err) {
            console.error(err);
            setError('An error occurred while generating images. Please check the console and try again later.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleDownload = useCallback((base64Data: string, index: number, activityStyleName: string) => {
        const link = document.createElement('a');
        link.href = `data:image/png;base64,${base64Data}`;
        const formattedName = activityStyleName.toLowerCase().replace(/\s+/g, '-');
        link.download = `ai-studioshot-${formattedName}-${index + 1}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }, []);

    const handleActivitySelect = (activity: ActivityStyle) => {
        setSelectedActivity(activity.name);
        setSelectedPrompt(activity.prompt);
    };

    return (
        <div className="min-h-screen bg-gray-900 text-white font-sans p-4 sm:p-6 md:p-8">
            <div className="max-w-6xl mx-auto">
                <header className="text-center mb-8">
                    <h1 className="text-4xl sm:text-5xl font-bold bg-gradient-to-r from-purple-500 to-pink-500 text-transparent bg-clip-text pb-2">
                        AI StudioShot: Activity Photos
                    </h1>
                    <p className="text-gray-300 mt-2 text-lg" role="banner" aria-label="Application description">
                        Generate professional activity photos from your own pictures.
                    </p>
                </header>

                <main>
                    <div className="bg-gray-800/50 p-6 rounded-2xl shadow-2xl backdrop-blur-lg border border-white/10 mb-8">
                        <div className="flex flex-col md:flex-row items-center gap-6">
                            <div className="w-full md:w-1/3 flex flex-col items-center">
                                <label className="block text-gray-300 text-sm font-medium mb-2 text-center">
                                    1. Select Activity Style
                                </label>
                                <div className="w-full flex flex-col justify-center gap-2 mb-4 text-xs" role="tablist" aria-label="Activity style selection">
                                    {activityStyles.map(activity => (
                                        <button
                                            key={activity.name}
                                            onClick={() => handleActivitySelect(activity)}
                                            className={`w-full px-2 py-2 rounded-lg font-semibold transition-all focus:outline-none focus:ring-2 focus:ring-pink-400 focus:ring-offset-2 focus:ring-offset-gray-900 ${selectedActivity === activity.name ? 'bg-pink-500 text-white shadow-lg' : 'bg-gray-700 text-gray-200 hover:bg-gray-600'}`}
                                            role="tab"
                                            aria-selected={selectedActivity === activity.name}
                                        >
                                            {activity.name}
                                        </button>
                                    ))}
                                </div>
                                
                                <label className="block text-gray-300 text-sm font-medium mb-2 text-center">
                                    2. Upload Your Photo
                                </label>
                                <div className="w-full mb-4">
                                    <label htmlFor="file-upload" className="w-full cursor-pointer bg-purple-600 hover:bg-purple-700 focus-within:bg-purple-500 transition-all duration-300 text-white font-bold py-3 px-4 rounded-lg text-center shadow-md block focus:outline-none focus:ring-2 focus:ring-purple-400 focus:ring-offset-2 focus:ring-offset-gray-900">
                                        {originalImage ? 'Change Image' : 'Select Image'}
                                    </label>
                                    <input
                                        id="file-upload"
                                        type="file"
                                        accept="image/png, image/jpeg, image/webp"
                                        className="hidden"
                                        onChange={handleImageUpload}
                                        aria-describedby="file-upload-help"
                                    />
                                    <p id="file-upload-help" className="text-gray-400 text-xs mt-2 text-center">
                                        PNG, JPEG, WebP supported.
                                    </p>
                                </div>
                                {originalImage && (
                                    <button
                                        onClick={handleSubmit}
                                        disabled={isLoading}
                                        className="w-full bg-pink-500 hover:bg-pink-600 disabled:bg-gray-600 disabled:cursor-not-allowed transition-all duration-300 text-white font-bold py-3 px-4 rounded-lg flex items-center justify-center shadow-md focus:outline-none focus:ring-2 focus:ring-pink-400 focus:ring-offset-2 focus:ring-offset-gray-900 text-lg"
                                    >
                                        {isLoading ? (
                                            <>
                                                <Spinner />
                                                <span className="ml-3">Generating...</span>
                                            </>
                                        ) : (
                                            '3. Generate Photoshoot'
                                        )}
                                    </button>
                                )}
                            </div>
                            <div className="w-full md:w-2/3 h-64 md:h-auto md:aspect-[4/3] bg-gray-900/50 rounded-lg flex items-center justify-center border-2 border-dashed border-gray-600" role="img" aria-label="Image preview area">
                                {originalImage ? (
                                    <img
                                        src={originalImage}
                                        alt="Your uploaded image preview"
                                        className="max-h-full max-w-full object-contain rounded-md"
                                    />
                                ) : (
                                    <div className="text-center p-4">
                                        <p className="text-gray-400 text-lg">Image Preview</p>
                                        <p className="text-gray-500 text-sm mt-2">Your photo will appear here after upload.</p>
                                    </div>
                                )}
                            </div>
                        </div>
                         {error && (
                            <div className="mt-6 p-4 bg-red-900/50 border border-red-500 rounded-lg" role="alert" aria-live="assertive">
                                <p className="text-red-300 text-center font-medium">{error}</p>
                            </div>
                         )}
                    </div>

                    {isLoading && !generatedImages.length && (
                        <div className="text-center" role="status" aria-live="polite" aria-label="Generation in progress">
                             <div className="inline-block mb-4" aria-hidden="true">
                                <Spinner />
                             </div>
                            <p className="text-xl font-medium">AI is working its magic... Hang tight!</p>
                            <p className="text-gray-400 text-sm mt-2">
                                {`Generating a photo with the "${selectedActivity}" style. This can take a moment.`}
                            </p>
                        </div>
                    )}

                    {generatedImages.length > 0 && (
                        <div role="region" aria-label="Generated photoshoot results">
                            <h2 className="text-2xl font-bold text-center mb-6" id="results-heading">
                                Your Photoshoot Results
                            </h2>
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                                {generatedImages.map((img, index) => (
                                    <ImageResult
                                        key={index}
                                        base64Data={img.data}
                                        index={index}
                                        onDownload={handleDownload}
                                        activityStyleName={img.style}
                                    />
                                ))}
                            </div>
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
}
