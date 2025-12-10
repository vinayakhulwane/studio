'use client';

import { useRouter } from 'next/navigation';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useUser } from '@/contexts/user-context';
import { IngeniLearnLogo } from '@/components/icons';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import type { User } from '@/lib/types';

export default function LoginPage() {
  const { setUser, availableUsers } = useUser();
  const router = useRouter();

  const handleLogin = (user: User) => {
    setUser(user);
    router.push('/');
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
      <div className="flex items-center gap-2 mb-8">
        <IngeniLearnLogo className="h-8 w-8 text-primary" />
        <span className="font-headline text-3xl font-bold">IngeniLearn</span>
      </div>
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <CardTitle>Welcome Back</CardTitle>
          <CardDescription>Select a profile to sign in</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {availableUsers.map((user) => {
              const userInitials = user.name.split(' ').map((n) => n[0]).join('');
              return (
                <Button
                  key={user.id}
                  onClick={() => handleLogin(user)}
                  variant="outline"
                  className="w-full h-14 justify-start"
                >
                  <Avatar className="mr-4">
                    <AvatarImage src={`https://picsum.photos/seed/${user.id}/40/40`} />
                    <AvatarFallback>{userInitials}</AvatarFallback>
                  </Avatar>
                  <div className="text-left">
                    <div className="font-semibold">{user.name}</div>
                    <div className="text-sm text-muted-foreground capitalize">{user.role}</div>
                  </div>
                </Button>
              )
            })}
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
