'use client'

import { useState, useRef, useEffect } from 'react'
import { Camera, Globe, History, Crown, X, Sparkles, MapPin, Info, Settings, Menu } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'

interface Translation {
  id: string
  image: string
  originalText: string
  translatedText: string
  language: string
  timestamp: number
  description?: string
  history?: string
  location?: string
  isPremium?: boolean
}

interface UserProfile {
  isPremium: boolean
  targetLanguage: string
  translationHistory: Translation[]
}

export default function TranslatorApp() {
  const [isCapturing, setIsCapturing] = useState(false)
  const [capturedImage, setCapturedImage] = useState<string | null>(null)
  const [isTranslating, setIsTranslating] = useState(false)
  const [currentTranslation, setCurrentTranslation] = useState<Translation | null>(null)
  const [showPremiumModal, setShowPremiumModal] = useState(false)
  const [userProfile, setUserProfile] = useState<UserProfile>({
    isPremium: false,
    targetLanguage: 'pt',
    translationHistory: []
  })
  
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const streamRef = useRef<MediaStream | null>(null)

  // Load user profile from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('translatorProfile')
    if (saved) {
      setUserProfile(JSON.parse(saved))
    }
  }, [])

  // Save user profile to localStorage
  useEffect(() => {
    localStorage.setItem('translatorProfile', JSON.stringify(userProfile))
  }, [userProfile])

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' },
        audio: false 
      })
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        streamRef.current = stream
        setIsCapturing(true)
      }
    } catch (error) {
      console.error('Erro ao acessar câmera:', error)
      alert('Não foi possível acessar a câmera. Verifique as permissões.')
    }
  }

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop())
      streamRef.current = null
    }
    setIsCapturing(false)
  }

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current
      const canvas = canvasRef.current
      canvas.width = video.videoWidth
      canvas.height = video.videoHeight
      const ctx = canvas.getContext('2d')
      if (ctx) {
        ctx.drawImage(video, 0, 0)
        const imageData = canvas.toDataURL('image/jpeg')
        setCapturedImage(imageData)
        stopCamera()
        translateImage(imageData)
      }
    }
  }

  const translateImage = async (imageData: string) => {
    setIsTranslating(true)
    
    // Simulação de tradução com IA (em produção, usar OpenAI Vision API)
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    const mockTranslations = [
      {
        originalText: 'Welcome to Paris',
        translatedText: 'Bem-vindo a Paris',
        description: 'A Torre Eiffel é um dos monumentos mais icônicos do mundo, construída em 1889 para a Exposição Universal.',
        history: 'Projetada por Gustave Eiffel, a torre tem 330 metros de altura e recebe cerca de 7 milhões de visitantes por ano.',
        location: 'Paris, França',
        isPremium: false
      },
      {
        originalText: 'Museum Entrance',
        translatedText: 'Entrada do Museu',
        description: 'O Louvre é o maior museu de arte do mundo e um monumento histórico em Paris.',
        history: 'Originalmente construído como fortaleza no século XII, tornou-se museu em 1793. Abriga mais de 380.000 objetos e exibe 35.000 obras de arte.',
        location: 'Paris, França',
        isPremium: true
      },
      {
        originalText: 'Restaurant Menu',
        translatedText: 'Cardápio do Restaurante',
        description: 'Culinária francesa tradicional com pratos típicos da região.',
        history: 'A gastronomia francesa é reconhecida pela UNESCO como patrimônio cultural imaterial da humanidade desde 2010.',
        location: 'França',
        isPremium: true
      }
    ]

    const randomTranslation = mockTranslations[Math.floor(Math.random() * mockTranslations.length)]
    
    const translation: Translation = {
      id: Date.now().toString(),
      image: imageData,
      ...randomTranslation,
      language: userProfile.targetLanguage,
      timestamp: Date.now()
    }

    // Check if premium content and user is not premium
    if (translation.isPremium && !userProfile.isPremium) {
      setShowPremiumModal(true)
    }

    setCurrentTranslation(translation)
    setUserProfile(prev => ({
      ...prev,
      translationHistory: [translation, ...prev.translationHistory.slice(0, 19)]
    }))
    setIsTranslating(false)
  }

  const retakePhoto = () => {
    setCapturedImage(null)
    setCurrentTranslation(null)
    startCamera()
  }

  const upgradeToPremium = () => {
    setUserProfile(prev => ({ ...prev, isPremium: true }))
    setShowPremiumModal(false)
  }

  const languages = [
    { code: 'pt', name: 'Português', flag: '🇧🇷' },
    { code: 'en', name: 'English', flag: '🇺🇸' },
    { code: 'es', name: 'Español', flag: '🇪🇸' },
    { code: 'fr', name: 'Français', flag: '🇫🇷' },
    { code: 'de', name: 'Deutsch', flag: '🇩🇪' },
    { code: 'it', name: 'Italiano', flag: '🇮🇹' },
    { code: 'ja', name: '日本語', flag: '🇯🇵' },
    { code: 'zh', name: '中文', flag: '🇨🇳' },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-purple-100 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
                <Globe className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                  IdentifAI
                </h1>
                <p className="text-xs text-gray-500">Traduza o mundo ao seu redor</p>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              {userProfile.isPremium ? (
                <Badge className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white border-0">
                  <Crown className="w-3 h-3 mr-1" />
                  Premium
                </Badge>
              ) : (
                <Button 
                  size="sm" 
                  onClick={() => setShowPremiumModal(true)}
                  className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
                >
                  <Crown className="w-4 h-4 mr-1" />
                  Upgrade
                </Button>
              )}
              
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon">
                    <Menu className="w-5 h-5" />
                  </Button>
                </SheetTrigger>
                <SheetContent>
                  <SheetHeader>
                    <SheetTitle>Configurações</SheetTitle>
                  </SheetHeader>
                  <div className="mt-6 space-y-4">
                    <div>
                      <label className="text-sm font-medium mb-2 block">Idioma de Tradução</label>
                      <Select 
                        value={userProfile.targetLanguage}
                        onValueChange={(value) => setUserProfile(prev => ({ ...prev, targetLanguage: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {languages.map(lang => (
                            <SelectItem key={lang.code} value={lang.code}>
                              {lang.flag} {lang.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6 max-w-4xl">
        <Tabs defaultValue="camera" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-6">
            <TabsTrigger value="camera" className="flex items-center gap-2">
              <Camera className="w-4 h-4" />
              Câmera
            </TabsTrigger>
            <TabsTrigger value="history" className="flex items-center gap-2">
              <History className="w-4 h-4" />
              Histórico
            </TabsTrigger>
          </TabsList>

          {/* Camera Tab */}
          <TabsContent value="camera" className="space-y-4">
            {!isCapturing && !capturedImage && (
              <Card className="p-8 text-center border-2 border-dashed border-purple-200 bg-white/50">
                <div className="flex flex-col items-center gap-4">
                  <div className="w-20 h-20 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full flex items-center justify-center">
                    <Camera className="w-10 h-10 text-white" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-gray-800 mb-2">
                      Traduza Instantaneamente
                    </h2>
                    <p className="text-gray-600 mb-6">
                      Aponte sua câmera para qualquer texto, objeto ou local e descubra sua tradução e história
                    </p>
                  </div>
                  <Button 
                    size="lg"
                    onClick={startCamera}
                    className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white px-8"
                  >
                    <Camera className="w-5 h-5 mr-2" />
                    Abrir Câmera
                  </Button>
                </div>
              </Card>
            )}

            {isCapturing && (
              <div className="relative rounded-2xl overflow-hidden shadow-2xl">
                <video 
                  ref={videoRef} 
                  autoPlay 
                  playsInline
                  className="w-full h-[60vh] object-cover bg-black"
                />
                <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/80 to-transparent">
                  <div className="flex justify-center gap-4">
                    <Button 
                      variant="outline" 
                      size="icon"
                      onClick={stopCamera}
                      className="w-14 h-14 rounded-full bg-white/90 hover:bg-white"
                    >
                      <X className="w-6 h-6" />
                    </Button>
                    <Button 
                      size="icon"
                      onClick={capturePhoto}
                      className="w-16 h-16 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
                    >
                      <Camera className="w-8 h-8" />
                    </Button>
                  </div>
                </div>
                <canvas ref={canvasRef} className="hidden" />
              </div>
            )}

            {capturedImage && (
              <div className="space-y-4">
                <Card className="overflow-hidden shadow-xl">
                  <img 
                    src={capturedImage} 
                    alt="Captured" 
                    className="w-full h-64 object-cover"
                  />
                </Card>

                {isTranslating && (
                  <Card className="p-8 text-center bg-gradient-to-br from-purple-50 to-pink-50">
                    <div className="flex flex-col items-center gap-4">
                      <div className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin" />
                      <div>
                        <h3 className="text-xl font-bold text-gray-800 mb-2">
                          Analisando imagem...
                        </h3>
                        <p className="text-gray-600">
                          Identificando texto e contexto
                        </p>
                      </div>
                    </div>
                  </Card>
                )}

                {currentTranslation && !isTranslating && (
                  <Card className="p-6 space-y-4 bg-white shadow-xl">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <Sparkles className="w-5 h-5 text-purple-500" />
                          <h3 className="text-lg font-bold text-gray-800">Tradução</h3>
                        </div>
                        <p className="text-sm text-gray-500 mb-2">{currentTranslation.originalText}</p>
                        <p className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                          {currentTranslation.translatedText}
                        </p>
                      </div>
                      {currentTranslation.isPremium && !userProfile.isPremium && (
                        <Badge className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white border-0">
                          <Crown className="w-3 h-3 mr-1" />
                          Premium
                        </Badge>
                      )}
                    </div>

                    {currentTranslation.location && (
                      <div className="flex items-start gap-2 p-3 bg-blue-50 rounded-lg">
                        <MapPin className="w-5 h-5 text-blue-500 mt-0.5" />
                        <div>
                          <p className="text-sm font-medium text-blue-900">Localização</p>
                          <p className="text-sm text-blue-700">{currentTranslation.location}</p>
                        </div>
                      </div>
                    )}

                    {currentTranslation.description && (
                      <div className="flex items-start gap-2 p-3 bg-purple-50 rounded-lg">
                        <Info className="w-5 h-5 text-purple-500 mt-0.5" />
                        <div>
                          <p className="text-sm font-medium text-purple-900">Descrição</p>
                          <p className="text-sm text-purple-700">{currentTranslation.description}</p>
                        </div>
                      </div>
                    )}

                    {currentTranslation.history && (
                      <div className={`p-4 rounded-lg ${
                        currentTranslation.isPremium && !userProfile.isPremium 
                          ? 'bg-gray-100 relative overflow-hidden' 
                          : 'bg-orange-50'
                      }`}>
                        <div className="flex items-start gap-2">
                          <History className="w-5 h-5 text-orange-500 mt-0.5" />
                          <div className="flex-1">
                            <p className="text-sm font-medium text-orange-900 mb-1">História & Curiosidades</p>
                            <p className={`text-sm text-orange-700 ${
                              currentTranslation.isPremium && !userProfile.isPremium ? 'blur-sm' : ''
                            }`}>
                              {currentTranslation.history}
                            </p>
                          </div>
                        </div>
                        {currentTranslation.isPremium && !userProfile.isPremium && (
                          <div className="absolute inset-0 flex items-center justify-center bg-black/20 backdrop-blur-[2px]">
                            <Button 
                              onClick={() => setShowPremiumModal(true)}
                              className="bg-gradient-to-r from-yellow-400 to-orange-500 hover:from-yellow-500 hover:to-orange-600"
                            >
                              <Crown className="w-4 h-4 mr-2" />
                              Desbloquear com Premium
                            </Button>
                          </div>
                        )}
                      </div>
                    )}

                    <Button 
                      onClick={retakePhoto}
                      className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
                    >
                      <Camera className="w-4 h-4 mr-2" />
                      Nova Tradução
                    </Button>
                  </Card>
                )}
              </div>
            )}
          </TabsContent>

          {/* History Tab */}
          <TabsContent value="history" className="space-y-4">
            {userProfile.translationHistory.length === 0 ? (
              <Card className="p-8 text-center border-2 border-dashed border-purple-200 bg-white/50">
                <History className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-gray-800 mb-2">
                  Nenhuma tradução ainda
                </h3>
                <p className="text-gray-600">
                  Suas traduções aparecerão aqui
                </p>
              </Card>
            ) : (
              <div className="grid gap-4">
                {userProfile.translationHistory.map((translation) => (
                  <Card key={translation.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                    <div className="flex flex-col sm:flex-row gap-4 p-4">
                      <img 
                        src={translation.image} 
                        alt="Translation" 
                        className="w-full sm:w-32 h-32 object-cover rounded-lg"
                      />
                      <div className="flex-1 space-y-2">
                        <div className="flex items-start justify-between">
                          <div>
                            <p className="text-sm text-gray-500">{translation.originalText}</p>
                            <p className="text-lg font-bold text-gray-800">{translation.translatedText}</p>
                          </div>
                          {translation.isPremium && (
                            <Badge className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white border-0">
                              <Crown className="w-3 h-3" />
                            </Badge>
                          )}
                        </div>
                        {translation.location && (
                          <p className="text-sm text-gray-600 flex items-center gap-1">
                            <MapPin className="w-4 h-4" />
                            {translation.location}
                          </p>
                        )}
                        <p className="text-xs text-gray-400">
                          {new Date(translation.timestamp).toLocaleString('pt-BR')}
                        </p>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </main>

      {/* Premium Modal */}
      <Dialog open={showPremiumModal} onOpenChange={setShowPremiumModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-2xl">
              <Crown className="w-6 h-6 text-yellow-500" />
              IdentifAI Premium
            </DialogTitle>
            <DialogDescription>
              Desbloqueie recursos exclusivos e aproveite ao máximo sua experiência
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="bg-gradient-to-br from-purple-50 to-pink-50 p-4 rounded-lg space-y-3">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center flex-shrink-0">
                  <Sparkles className="w-4 h-4 text-white" />
                </div>
                <div>
                  <p className="font-medium text-gray-800">Histórias Detalhadas</p>
                  <p className="text-sm text-gray-600">Acesse informações históricas completas sobre locais e objetos</p>
                </div>
              </div>
              
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-pink-500 rounded-full flex items-center justify-center flex-shrink-0">
                  <Globe className="w-4 h-4 text-white" />
                </div>
                <div>
                  <p className="font-medium text-gray-800">Traduções Ilimitadas</p>
                  <p className="text-sm text-gray-600">Traduza quantas vezes quiser sem limites</p>
                </div>
              </div>
              
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-orange-500 rounded-full flex items-center justify-center flex-shrink-0">
                  <Info className="w-4 h-4 text-white" />
                </div>
                <div>
                  <p className="font-medium text-gray-800">Curiosidades Exclusivas</p>
                  <p className="text-sm text-gray-600">Descubra fatos interessantes e dicas de viagem</p>
                </div>
              </div>
            </div>

            <div className="text-center">
              <p className="text-3xl font-bold text-gray-800 mb-1">R$ 19,90<span className="text-lg text-gray-500">/mês</span></p>
              <p className="text-sm text-gray-500">Cancele quando quiser</p>
            </div>

            <Button 
              onClick={upgradeToPremium}
              className="w-full bg-gradient-to-r from-yellow-400 to-orange-500 hover:from-yellow-500 hover:to-orange-600 text-white font-bold py-6 text-lg"
            >
              <Crown className="w-5 h-5 mr-2" />
              Assinar Premium
            </Button>

            <p className="text-xs text-center text-gray-500">
              * Modo demonstração - assinatura simulada para fins de teste
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
