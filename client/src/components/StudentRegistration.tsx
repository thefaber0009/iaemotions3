import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { useLocation } from "wouter";

// ✅ CORREGIDO: Define el esquema manualmente en lugar de importar insertStudentSchema
const registrationSchema = z.object({
  age: z.coerce.number({
    required_error: "La edad es requerida",
    invalid_type_error: "Ingresa un número válido",
  }).min(6, "Edad mínima: 6 años").max(25, "Edad máxima: 25 años"),
  
  grade: z.string().min(1, "Selecciona un grado"),
  
  institution: z.string().trim().min(1, "La institución es requerida"),
});

type RegistrationFormData = z.infer<typeof registrationSchema>;

export default function StudentRegistration() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();

  const form = useForm<RegistrationFormData>({
    resolver: zodResolver(registrationSchema),
    defaultValues: {
      age: 16,
      grade: "8° Grado",
      institution: "",
    },
  });

  const registerMutation = useMutation({
    mutationFn: async (data: RegistrationFormData) => {
      await apiRequest("POST", "/api/student/register", data);
    },
    onSuccess: () => {
      toast({
        title: "¡Registro exitoso!",
        description: "Tu perfil ha sido creado correctamente",
      });
      // Invalidate and refetch student profile
      queryClient.invalidateQueries({ queryKey: ["/api/student/profile"] });
      
      // Force navigation refresh to show main app
      setTimeout(() => {
        window.location.reload();
      }, 1000);
    },
    onError: (error) => {
      toast({
        title: "Error al registrar",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: RegistrationFormData) => {
    console.log('Form submitted with data:', data);
    console.log('Form errors:', form.formState.errors);
    registerMutation.mutate(data);
  };

  return (
    <div className="app-container">
      <div className="app-header">
        <div className="text-center">
          <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <span className="text-2xl">👋</span>
          </div>
          <h1 className="text-2xl font-bold mb-2">¡Bienvenido!</h1>
          <p className="text-white/90">Completa tu perfil para comenzar</p>
        </div>
      </div>

      <div className="px-4 py-8">
        <div className="app-card">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit, (errors) => {
              console.log("Form validation errors:", errors);
              toast({
                title: "Completa el formulario",
                description: "Revisa los campos requeridos",
                variant: "destructive",
              });
            })} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="age"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Edad</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          placeholder="16"
                          {...field}
                          onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="grade"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Grado</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecciona tu grado" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="6° Grado">6° Grado</SelectItem>
                          <SelectItem value="7° Grado">7° Grado</SelectItem>
                          <SelectItem value="8° Grado">8° Grado</SelectItem>
                          <SelectItem value="9° Grado">9° Grado</SelectItem>
                          <SelectItem value="10° Grado">10° Grado</SelectItem>
                          <SelectItem value="11° Grado">11° Grado</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="institution"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Institución Educativa</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Ej: Colegio San José"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button
                type="submit"
                disabled={registerMutation.isPending}
                className="w-full app-button"
                data-testid="button-crear-perfil"
              >
                {registerMutation.isPending ? "Creando cuenta..." : "Crear Perfil"}
              </Button>
            </form>
          </Form>
        </div>
      </div>
    </div>
  );
}