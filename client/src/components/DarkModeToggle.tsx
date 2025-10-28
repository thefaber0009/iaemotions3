import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Moon, Sun, Monitor } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

type Theme = 'light' | 'dark' | 'system';

export default function DarkModeToggle() {
  const [theme, setTheme] = useState<Theme>('system');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const savedTheme = localStorage.getItem('theme') as Theme || 'system';
    setTheme(savedTheme);
    applyTheme(savedTheme);
  }, []);

  const applyTheme = (theme: Theme) => {
    const root = window.document.documentElement;
    
    if (theme === 'system') {
      const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      root.classList.toggle('dark', systemTheme === 'dark');
    } else {
      root.classList.toggle('dark', theme === 'dark');
    }
  };

  const changeTheme = (newTheme: Theme) => {
    setTheme(newTheme);
    localStorage.setItem('theme', newTheme);
    applyTheme(newTheme);
  };

  if (!mounted) return null;

  const getIcon = () => {
    if (theme === 'dark') return <Moon className="w-4 h-4" />;
    if (theme === 'light') return <Sun className="w-4 h-4" />;
    return <Monitor className="w-4 h-4" />;
  };

  const getLabel = () => {
    if (theme === 'dark') return 'Oscuro';
    if (theme === 'light') return 'Claro';
    return 'Sistema';
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className="text-white hover:bg-white/20">
          {getIcon()}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Monitor className="w-5 h-5" />
            <span>Tema de la Aplicación</span>
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-2">
          <Button
            variant={theme === 'light' ? 'default' : 'outline'}
            className="w-full justify-start"
            onClick={() => changeTheme('light')}
          >
            <Sun className="w-4 h-4 mr-2" />
            Modo Claro
          </Button>
          <Button
            variant={theme === 'dark' ? 'default' : 'outline'}
            className="w-full justify-start"
            onClick={() => changeTheme('dark')}
          >
            <Moon className="w-4 h-4 mr-2" />
            Modo Oscuro
          </Button>
          <Button
            variant={theme === 'system' ? 'default' : 'outline'}
            className="w-full justify-start"
            onClick={() => changeTheme('system')}
          >
            <Monitor className="w-4 h-4 mr-2" />
            Seguir Sistema
          </Button>
        </div>
        <div className="text-sm text-gray-600 dark:text-gray-400 mt-4">
          <p><strong>Actual:</strong> {getLabel()}</p>
          <p className="text-xs mt-1">
            El tema se sincroniza automáticamente en todos tus dispositivos.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}