
'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useToast } from '@/hooks/use-toast';
import { User, Mail, Phone, Briefcase, Save, Camera, Activity } from 'lucide-react';
import Chatbot from '@/components/chatbot';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export default function ProfilePage() {
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const pageImage = PlaceHolderImages.find(img => img.id === 'profile-banner');

  // Mock user data
  const [userData, setUserData] = useState({
    name: 'Dr. Alex Ramirez',
    role: 'Epidemiólogo',
    email: 'alex.ramirez@minsa.gob.pe',
    phone: '+51 987 654 321',
    cmp: '78910',
    avatar: 'https://i.pravatar.cc/150?u=a042581f4e29026704d'
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setUserData(prev => ({ ...prev, [name]: value }));
  };

  const handleSaveChanges = () => {
    setIsEditing(false);
    toast({
      title: 'Perfil Actualizado',
      description: 'Tu información ha sido guardada exitosamente.',
    });
  };

  return (
    <div className="w-full max-w-5xl mx-auto py-8 relative space-y-8">
       {pageImage && (
        <Card className="relative overflow-hidden bg-gradient-to-r from-gray-600 to-slate-500 text-white shadow-lg h-48">
          <Image 
              src={pageImage.imageUrl} 
              alt={pageImage.description}
              layout="fill"
              objectFit="cover"
              className="opacity-20"
              data-ai-hint={pageImage.imageHint}
          />
          <div className="relative p-8 md:p-12">
              <h1 className="text-4xl font-bold tracking-tight">Perfil de Usuario</h1>
              <p className="mt-4 text-lg max-w-3xl">
                Visualiza y actualiza tu información personal y profesional.
              </p>
          </div>
        </Card>
      )}
      <Card className="shadow-lg">
        <CardHeader className="text-center pt-12">
          <div className="relative w-32 h-32 mx-auto -mt-24">
            <Avatar className="w-32 h-32 border-4 border-background shadow-lg">
              <AvatarImage src={userData.avatar} alt="Foto de perfil" />
              <AvatarFallback className="text-4xl">
                {userData.name.split(' ').map(n => n[0]).join('')}
              </AvatarFallback>
            </Avatar>
            {isEditing && (
              <Button size="icon" className="absolute bottom-1 right-1 rounded-full h-10 w-10">
                <Camera className="h-5 w-5" />
              </Button>
            )}
          </div>
          <CardTitle className="text-3xl font-bold mt-4">{userData.name}</CardTitle>
          <CardDescription className="text-lg text-muted-foreground">{userData.role}</CardDescription>
        </CardHeader>
        <CardContent className="mt-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="name" className="flex items-center gap-2"><User className="h-4 w-4 text-muted-foreground" /> Nombre Completo</Label>
              <Input id="name" name="name" value={userData.name} onChange={handleInputChange} disabled={!isEditing} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="role" className="flex items-center gap-2"><Briefcase className="h-4 w-4 text-muted-foreground" /> Cargo</Label>
              <Input id="role" name="role" value={userData.role} onChange={handleInputChange} disabled={!isEditing} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email" className="flex items-center gap-2"><Mail className="h-4 w-4 text-muted-foreground" /> Correo Electrónico</Label>
              <Input id="email" name="email" type="email" value={userData.email} onChange={handleInputChange} disabled={!isEditing} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone" className="flex items-center gap-2"><Phone className="h-4 w-4 text-muted-foreground" /> Celular</Label>
              <Input id="phone" name="phone" type="tel" value={userData.phone} onChange={handleInputChange} disabled={!isEditing} />
            </div>
             <div className="space-y-2 md:col-span-2">
              <Label htmlFor="cmp" className="flex items-center gap-2"><Activity className="h-4 w-4 text-muted-foreground" /> N° de Colegiatura (CMP)</Label>
              <Input id="cmp" name="cmp" value={userData.cmp} onChange={handleInputChange} disabled={!isEditing} />
            </div>
          </div>
        </CardContent>
        <CardFooter className="flex justify-end">
          {isEditing ? (
            <div className="flex gap-2">
                <Button variant="outline" onClick={() => setIsEditing(false)}>Cancelar</Button>
                <Button onClick={handleSaveChanges}>
                    <Save className="mr-2 h-4 w-4" />
                    Guardar Cambios
                </Button>
            </div>
          ) : (
            <Button onClick={() => setIsEditing(true)}>Editar Perfil</Button>
          )}
        </CardFooter>
      </Card>
      <Chatbot />
    </div>
  );
}
