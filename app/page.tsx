"use client"

import { useState, useEffect } from "react"
import { Settings, Plus, Pencil, Trash2, AlertTriangle, ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { Alert, AlertDescription } from "@/components/ui/alert"

// Tipos de datos
type Carrera = {
  codCarrera: string
  nombreCarrera: string
  descripcionCarrera: string
  fechaBajaCarrera: string | null
}

type Puesto = {
  codPuesto: string
  nombrePuesto: string
  descripcionPuesto: string
  fechaBajaPuesto: string | null
  carreras: string[]
}

// Datos de ejemplo
const carrerasIniciales: Carrera[] = [
  {
    codCarrera: "CAR001",
    nombreCarrera: "Ingeniería en Sistemas",
    descripcionCarrera: "Carrera de grado en sistemas de información",
    fechaBajaCarrera: null,
  },
  {
    codCarrera: "CAR002",
    nombreCarrera: "Licenciatura en Administración",
    descripcionCarrera: "Carrera de grado en administración de empresas",
    fechaBajaCarrera: null,
  },
  {
    codCarrera: "CAR003",
    nombreCarrera: "Ingeniería Industrial",
    descripcionCarrera: "Carrera de grado en ingeniería industrial",
    fechaBajaCarrera: null,
  },
  {
    codCarrera: "CAR004",
    nombreCarrera: "Contador Público",
    descripcionCarrera: "Carrera de grado en ciencias económicas",
    fechaBajaCarrera: null,
  },
]

const puestosIniciales: Puesto[] = [
  {
    codPuesto: "P001",
    nombrePuesto: "Desarrollador Full Stack",
    descripcionPuesto: "Desarrollo de aplicaciones web completas",
    fechaBajaPuesto: null,
    carreras: ["CAR001"],
  },
  {
    codPuesto: "P002",
    nombrePuesto: "Analista de Datos",
    descripcionPuesto: "Análisis y visualización de datos empresariales",
    fechaBajaPuesto: null,
    carreras: ["CAR001", "CAR002"],
  },
  {
    codPuesto: "P003",
    nombrePuesto: "Asistente Administrativo",
    descripcionPuesto: "Soporte en tareas administrativas generales",
    fechaBajaPuesto: null,
    carreras: ["CAR002", "CAR004"],
  },
]

export default function ABMPuestos() {
  const [puestos, setPuestos] = useState<Puesto[]>(puestosIniciales)
  const [carreras] = useState<Carrera[]>(carrerasIniciales)
  const [vista, setVista] = useState<
    "lista" | "agregar" | "seleccionarAccion" | "modificar" | "modificarCarreras" | "confirmarBaja"
  >("lista")
  const [puestoSeleccionado, setPuestoSeleccionado] = useState<Puesto | null>(null)
  const [formData, setFormData] = useState({ nombrePuesto: "", descripcionPuesto: "" })
  const [carrerasSeleccionadas, setCarrerasSeleccionadas] = useState<string[]>([])
  const [error, setError] = useState("")
  const [accionCarreras, setAccionCarreras] = useState<"agregar" | "quitar" | null>(null)

  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => {
        setError("")
      }, 5000)
      return () => clearTimeout(timer)
    }
  }, [error])

  // Función para validar datos
  const validarDatos = (nombre: string, descripcion: string): boolean => {
    if (!nombre.trim() || !descripcion.trim()) {
      setError("Los datos ingresados no son válidos. Intente nuevamente.")
      return false
    }
    if (nombre.length < 3) {
      setError("Los datos ingresados no son válidos. Intente nuevamente.")
      return false
    }
    // Verificar que el nombre no contenga solo números o caracteres especiales
    const contieneNumeros = /\d/.test(nombre)
    const contieneCaracteresEspeciales = /[^a-zA-ZáéíóúÁÉÍÓÚñÑ\s]/.test(nombre)

    if (contieneNumeros || contieneCaracteresEspeciales) {
      setError("Los datos ingresados no son válidos. Intente nuevamente.")
      return false
    }
    return true
  }

  // Función para verificar si el puesto ya existe
  const puestoExiste = (nombre: string, codPuestoActual?: string): boolean => {
    return puestos.some(
      (p) =>
        p.nombrePuesto.toLowerCase() === nombre.toLowerCase() &&
        p.fechaBajaPuesto === null &&
        p.codPuesto !== codPuestoActual,
    )
  }

  // Función para generar código de puesto
  const generarCodigoPuesto = (): string => {
    const numero = puestos.length + 1
    return `P${numero.toString().padStart(3, "0")}`
  }

  // Handler para agregar puesto
  const handleAgregarPuesto = () => {
    setError("")
    if (!validarDatos(formData.nombrePuesto, formData.descripcionPuesto)) {
      return
    }
    if (puestoExiste(formData.nombrePuesto)) {
      setError("El puesto ya se encuentra creado")
      return
    }
    if (carrerasSeleccionadas.length === 0) {
      setError("Debe seleccionar al menos una carrera")
      return
    }

    const nuevoPuesto: Puesto = {
      codPuesto: generarCodigoPuesto(),
      nombrePuesto: formData.nombrePuesto,
      descripcionPuesto: formData.descripcionPuesto,
      fechaBajaPuesto: null,
      carreras: carrerasSeleccionadas,
    }

    setPuestos([...puestos, nuevoPuesto])
    setFormData({ nombrePuesto: "", descripcionPuesto: "" })
    setCarrerasSeleccionadas([])
    setVista("lista")
  }

  // Handler para modificar datos del puesto
  const handleModificarDatos = () => {
    setError("")
    if (!validarDatos(formData.nombrePuesto, formData.descripcionPuesto)) {
      return
    }
    if (puestoExiste(formData.nombrePuesto, puestoSeleccionado?.codPuesto)) {
      setError("El puesto ya se encuentra creado")
      return
    }

    setPuestos(
      puestos.map((p) =>
        p.codPuesto === puestoSeleccionado?.codPuesto
          ? { ...p, nombrePuesto: formData.nombrePuesto, descripcionPuesto: formData.descripcionPuesto }
          : p,
      ),
    )
    setVista("lista")
    setPuestoSeleccionado(null)
  }

  // Handler para modificar carreras
  const handleModificarCarreras = () => {
    // Now allows saving even if no changes were made

    setPuestos(
      puestos.map((p) => {
        if (p.codPuesto === puestoSeleccionado?.codPuesto) {
          if (accionCarreras === "agregar") {
            const nuevasCarreras = [...new Set([...p.carreras, ...carrerasSeleccionadas])]
            return { ...p, carreras: nuevasCarreras }
          } else if (accionCarreras === "quitar") {
            const carrerasRestantes = p.carreras.filter((c) => !carrerasSeleccionadas.includes(c))
            return { ...p, carreras: carrerasRestantes }
          }
        }
        return p
      }),
    )

    setVista("lista")
    setPuestoSeleccionado(null)
    setCarrerasSeleccionadas([])
    setAccionCarreras(null)
  }

  // Handler para dar de baja
  const handleDarDeBaja = () => {
    // Simulación de verificación de proyectos activos
    const tieneProyectosActivos = Math.random() > 0.5

    if (tieneProyectosActivos) {
      setError("Usted no puede dar de baja este puesto debido a que se encuentra en uso.")
      // setMostrarConfirmacionBaja(false) // This was removed as the modal is gone
      return
    }

    setPuestos(
      puestos.map((p) =>
        p.codPuesto === puestoSeleccionado?.codPuesto ? { ...p, fechaBajaPuesto: new Date().toISOString() } : p,
      ),
    )
    // setMostrarConfirmacionBaja(false) // This was removed as the modal is gone
    setVista("lista")
    setPuestoSeleccionado(null)
  }

  // Handler para seleccionar puesto
  const handleSeleccionarPuesto = (puesto: Puesto, accion: "modificar" | "baja") => {
    setPuestoSeleccionado(puesto)
    setError("")
    if (accion === "modificar") {
      setVista("seleccionarAccion")
    } else {
      setVista("confirmarBaja")
    }
  }

  // Obtener nombre de carrera por código
  const getNombreCarrera = (codCarrera: string): string => {
    return carreras.find((c) => c.codCarrera === codCarrera)?.nombreCarrera || codCarrera
  }

  // Vista de lista
  if (vista === "lista") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8 px-8 flex items-center justify-center">
        <div className="w-full max-w-5xl">
          <h1 className="text-3xl font-bold text-center mb-8 text-slate-900">Sistema de Prácticas Profesionales</h1>

          <Card className="bg-white px-6 py-3 shadow-sm">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-purple-100 flex items-center justify-center">
                  <Settings className="w-6 h-6 text-purple-600" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-900">ABM Puesto</h2>
                  <p className="text-slate-600 text-sm">Administración de puestos de prácticas</p>
                </div>
              </div>
              <Button
                onClick={() => {
                  setVista("agregar")
                  setFormData({ nombrePuesto: "", descripcionPuesto: "" })
                  setCarrerasSeleccionadas([])
                  setError("")
                }}
                className="bg-black hover:bg-slate-800 text-white"
              >
                <Plus className="w-4 h-4 mr-2" />
                Agregar Puesto
              </Button>
            </div>

            {error && (
              <Alert className="mb-4 bg-red-50 border-red-200">
                <AlertTriangle className="h-4 w-4 text-red-600" />
                <AlertDescription className="text-red-800">{error}</AlertDescription>
              </Alert>
            )}

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="text-left py-3 px-4 text-slate-600 font-medium">Código</th>
                    <th className="text-left py-3 px-4 text-slate-600 font-medium">Nombre del Puesto</th>
                    <th className="text-left py-3 px-4 text-slate-600 font-medium">Descripción</th>
                    <th className="text-left py-3 px-4 text-slate-600 font-medium">Carreras</th>
                    <th className="text-left py-3 px-4 text-slate-600 font-medium">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {puestos
                    .filter((p) => p.fechaBajaPuesto === null)
                    .map((puesto) => (
                      <tr key={puesto.codPuesto} className="border-b border-slate-100 hover:bg-slate-50">
                        <td className="py-3 px-4 text-slate-900">{puesto.codPuesto}</td>
                        <td className="py-3 px-4 text-slate-900">{puesto.nombrePuesto}</td>
                        <td className="py-3 px-4 text-slate-600">{puesto.descripcionPuesto}</td>
                        <td className="py-3 px-4 text-slate-600">
                          {puesto.carreras.map((c) => getNombreCarrera(c)).join(", ")}
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleSeleccionarPuesto(puesto, "modificar")}
                              className="text-slate-700 border-slate-300"
                            >
                              <Pencil className="w-4 h-4 mr-1" />
                              Modificar
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleSeleccionarPuesto(puesto, "baja")}
                              className="text-slate-700 border-slate-300"
                            >
                              <Trash2 className="w-4 h-4 mr-1" />
                              Dar de Baja
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      </div>
    )
  }

  // Vista de agregar puesto
  if (vista === "agregar") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8 px-8 flex items-center justify-center">
        <div className="w-full max-w-lg">
          <h1 className="text-3xl font-bold text-center mb-8 text-slate-900">Sistema de Prácticas Profesionales</h1>

          <Card className="bg-white px-6 py-3 shadow-sm">
            <div className="flex flex-col items-center mb-4">
              <div className="w-14 h-14 rounded-full bg-green-100 flex items-center justify-center mb-3">
                <Plus className="w-7 h-7 text-green-600" />
              </div>
              <h2 className="text-xl font-bold text-slate-900 mb-1">Agregar Puesto</h2>
              <p className="text-slate-600 text-sm">Ingrese los datos del nuevo puesto</p>
            </div>

            <div className="space-y-4">
              <div>
                <Label htmlFor="nombrePuesto" className="text-slate-900">
                  Nombre del Puesto <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="nombrePuesto"
                  value={formData.nombrePuesto}
                  onChange={(e) => setFormData({ ...formData, nombrePuesto: e.target.value })}
                  placeholder="Ej: Desarrollador Full Stack"
                  className="mt-2"
                />
              </div>

              <div>
                <Label htmlFor="descripcionPuesto" className="text-slate-900">
                  Descripción del Puesto <span className="text-red-500">*</span>
                </Label>
                <Textarea
                  id="descripcionPuesto"
                  value={formData.descripcionPuesto}
                  onChange={(e) => setFormData({ ...formData, descripcionPuesto: e.target.value })}
                  placeholder="Descripción detallada del puesto"
                  className="mt-2 min-h-24"
                />
              </div>

              <div>
                <Label className="text-slate-900 mb-3 block">
                  Carreras Asociadas <span className="text-red-500">*</span>
                </Label>
                <div className="space-y-3 border border-slate-200 rounded-lg p-4">
                  {carreras
                    .filter((c) => c.fechaBajaCarrera === null)
                    .map((carrera) => (
                      <div key={carrera.codCarrera} className="flex items-start space-x-3">
                        <Checkbox
                          id={carrera.codCarrera}
                          checked={carrerasSeleccionadas.includes(carrera.codCarrera)}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              setCarrerasSeleccionadas([...carrerasSeleccionadas, carrera.codCarrera])
                            } else {
                              setCarrerasSeleccionadas(carrerasSeleccionadas.filter((c) => c !== carrera.codCarrera))
                            }
                          }}
                        />
                        <label htmlFor={carrera.codCarrera} className="flex-1 cursor-pointer">
                          <p className="font-medium text-slate-900 text-sm">
                            {carrera.codCarrera} - {carrera.nombreCarrera}
                          </p>
                          <p className="text-sm text-slate-600">{carrera.descripcionCarrera}</p>
                        </label>
                      </div>
                    ))}
                </div>
              </div>

              {error && (
                <Alert className="bg-red-50 border-red-200">
                  <AlertTriangle className="h-4 w-4 text-red-600" />
                  <AlertDescription className="text-red-800">{error}</AlertDescription>
                </Alert>
              )}

              <div className="flex gap-3 pt-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    setVista("lista")
                    setError("")
                  }}
                  className="flex-1"
                >
                  ← Volver
                </Button>
                <Button onClick={handleAgregarPuesto} className="flex-1 bg-green-600 hover:bg-green-700 text-white">
                  Agregar Puesto
                </Button>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h3 className="font-semibold text-blue-900 mb-2 text-sm">Ejemplos para prueba:</h3>
                <ul className="space-y-2 text-blue-800 text-sm">
                  <li className="flex items-start">
                    <span className="mr-2">•</span>
                    <span>
                      Ingrese "Desarrollador Full Stack" para simular alta exitosa con carreras de Ingeniería.
                    </span>
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2">•</span>
                    <span>Deje campos vacíos o ingrese menos de 3 caracteres para simular datos inválidos.</span>
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2">•</span>
                    <span>Ingrese el nombre de un puesto existente para simular error de puesto duplicado.</span>
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2">•</span>
                    <span>No seleccione ninguna carrera para simular error de validación.</span>
                  </li>
                </ul>
              </div>
            </div>
          </Card>
        </div>
      </div>
    )
  }

  if (vista === "seleccionarAccion") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8 px-8 flex items-center justify-center">
        <div className="w-full max-w-lg">
          <h1 className="text-3xl font-bold text-center mb-8 text-slate-900">Sistema de Prácticas Profesionales</h1>

          <Card className="bg-white px-6 py-3 shadow-sm relative">
            <Button
              variant="ghost"
              onClick={() => {
                setVista("lista")
                setPuestoSeleccionado(null)
                setError("")
              }}
              className="absolute top-4 left-4 text-slate-600 hover:text-slate-900"
            >
              <ArrowLeft className="w-5 h-5 mr-1" />
              Volver
            </Button>

            <div className="flex flex-col items-center mb-4 mt-8">
              <div className="w-14 h-14 rounded-full bg-blue-100 flex items-center justify-center mb-3">
                <Pencil className="w-7 h-7 text-blue-600" />
              </div>
              <h2 className="text-xl font-bold text-slate-900 mb-1">Modificar Puesto</h2>
              <p className="text-slate-600 text-sm">Código: {puestoSeleccionado?.codPuesto}</p>
            </div>

            <div className="space-y-4">
              <div className="text-center py-4">
                <p className="text-slate-900 text-base mb-6">¿Desea modificar los datos del puesto o sus carreras?</p>
                <div className="flex gap-4 justify-center">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setVista("modificarCarreras")
                      setError("")
                    }}
                    className="px-8"
                  >
                    Carreras
                  </Button>
                  <Button
                    onClick={() => {
                      setFormData({
                        nombrePuesto: puestoSeleccionado?.nombrePuesto || "",
                        descripcionPuesto: puestoSeleccionado?.descripcionPuesto || "",
                      })
                      setVista("modificar")
                      setError("")
                    }}
                    className="bg-black hover:bg-slate-800 text-white px-8"
                  >
                    Datos
                  </Button>
                </div>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h3 className="font-semibold text-blue-900 mb-2 text-sm">Ejemplos para prueba:</h3>
                <ul className="space-y-2 text-blue-800 text-sm">
                  <li className="flex items-start">
                    <span className="mr-2">•</span>
                    <span>Seleccione "Datos" para modificar el nombre y descripción del puesto.</span>
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2">•</span>
                    <span>Seleccione "Carreras" para agregar o quitar carreras asociadas al puesto.</span>
                  </li>
                </ul>
              </div>
            </div>
          </Card>
        </div>
      </div>
    )
  }

  // Vista de modificar puesto
  if (vista === "modificar") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8 px-8 flex items-center justify-center">
        <div className="w-full max-w-lg">
          <h1 className="text-3xl font-bold text-center mb-8 text-slate-900">Sistema de Prácticas Profesionales</h1>

          <Card className="bg-white px-6 py-3 shadow-sm">
            <div className="flex flex-col items-center mb-4">
              <div className="w-14 h-14 rounded-full bg-blue-100 flex items-center justify-center mb-3">
                <Pencil className="w-7 h-7 text-blue-600" />
              </div>
              <h2 className="text-xl font-bold text-slate-900 mb-1">Modificar Puesto</h2>
              <p className="text-slate-600 text-sm">Código: {puestoSeleccionado?.codPuesto}</p>
            </div>

            <div className="space-y-4">
              <div>
                <Label htmlFor="nombrePuesto" className="text-slate-900">
                  Nombre del Puesto <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="nombrePuesto"
                  value={formData.nombrePuesto}
                  onChange={(e) => setFormData({ ...formData, nombrePuesto: e.target.value })}
                  placeholder="Nombre Actual: Desarrollador Full Stack"
                  className="mt-2"
                />
              </div>

              <div>
                <Label htmlFor="descripcionPuesto" className="text-slate-900">
                  Descripción del Puesto <span className="text-red-500">*</span>
                </Label>
                <Textarea
                  id="descripcionPuesto"
                  value={formData.descripcionPuesto}
                  onChange={(e) => setFormData({ ...formData, descripcionPuesto: e.target.value })}
                  placeholder="Descripción actual del puesto"
                  className="mt-2 min-h-24"
                />
              </div>

              {error && (
                <Alert className="bg-red-50 border-red-200">
                  <AlertTriangle className="h-4 w-4 text-red-600" />
                  <AlertDescription className="text-red-800">{error}</AlertDescription>
                </Alert>
              )}

              <div className="flex gap-3 pt-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    setVista("seleccionarAccion")
                    setError("")
                  }}
                  className="flex-1"
                >
                  ← Volver
                </Button>
                <Button onClick={handleModificarDatos} className="flex-1 bg-black hover:bg-slate-800 text-white">
                  Modificar Estado
                </Button>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h3 className="font-semibold text-blue-900 mb-2 text-sm">Ejemplos para prueba:</h3>
                <ul className="space-y-2 text-blue-800 text-sm">
                  <li className="flex items-start">
                    <span className="mr-2">•</span>
                    <span>Ingrese nombre y descripción del Puesto para continuar.</span>
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2">•</span>
                    <span>Ingrese números o caracteres especiales para simular datos no válidos.</span>
                  </li>
                </ul>
              </div>
            </div>
          </Card>
        </div>
      </div>
    )
  }

  // Vista de modificar carreras
  if (vista === "modificarCarreras") {
    const carrerasDelPuesto = carreras.filter((c) => puestoSeleccionado?.carreras.includes(c.codCarrera))
    const carrerasDisponibles = carreras.filter(
      (c) => !puestoSeleccionado?.carreras.includes(c.codCarrera) && c.fechaBajaCarrera === null,
    )

    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8 px-8 flex items-center justify-center">
        <div className="w-full max-w-lg">
          <h1 className="text-3xl font-bold text-center mb-8 text-slate-900">Sistema de Prácticas Profesionales</h1>

          <Card className="bg-white px-6 py-3 shadow-sm">
            <div className="flex flex-col items-center mb-4">
              <div className="w-14 h-14 rounded-full bg-blue-100 flex items-center justify-center mb-3">
                <Pencil className="w-7 h-7 text-blue-600" />
              </div>
              <h2 className="text-xl font-bold text-slate-900 mb-1">Modificar Carreras del Puesto</h2>
              <p className="text-slate-600 text-sm">
                {puestoSeleccionado?.nombrePuesto} ({puestoSeleccionado?.codPuesto})
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <h3 className="font-semibold text-slate-900 mb-3 text-sm">Carreras actuales del puesto:</h3>
                <div className="border border-slate-200 rounded-lg p-4 bg-slate-50">
                  {carrerasDelPuesto.map((carrera) => (
                    <div key={carrera.codCarrera} className="py-2">
                      <p className="font-medium text-slate-900 text-sm">
                        {carrera.codCarrera} - {carrera.nombreCarrera}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {!accionCarreras && (
                <>
                  <div className="text-center py-2">
                    <p className="text-slate-900 text-sm mb-4">¿Desea agregar o quitar carreras?</p>
                  </div>
                  <div className="flex gap-3">
                    <Button
                      variant="outline"
                      onClick={() => {
                        setAccionCarreras("agregar")
                        setCarrerasSeleccionadas([])
                        setError("")
                      }}
                      className="flex-1"
                    >
                      Agregar
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => {
                        setAccionCarreras("quitar")
                        setCarrerasSeleccionadas([])
                        setError("")
                      }}
                      className="flex-1"
                    >
                      Quitar
                    </Button>
                  </div>
                </>
              )}

              {accionCarreras === "agregar" && (
                <div>
                  <Label className="text-slate-900 mb-3 block text-sm">
                    Seleccione las carreras que quiere agregar:
                  </Label>
                  <div className="space-y-3 border border-slate-200 rounded-lg p-4">
                    {carrerasDisponibles.length > 0 ? (
                      carrerasDisponibles.map((carrera) => (
                        <div key={carrera.codCarrera} className="flex items-start space-x-3">
                          <Checkbox
                            id={`agregar-${carrera.codCarrera}`}
                            checked={carrerasSeleccionadas.includes(carrera.codCarrera)}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                setCarrerasSeleccionadas([...carrerasSeleccionadas, carrera.codCarrera])
                              } else {
                                setCarrerasSeleccionadas(carrerasSeleccionadas.filter((c) => c !== carrera.codCarrera))
                              }
                            }}
                          />
                          <label htmlFor={`agregar-${carrera.codCarrera}`} className="flex-1 cursor-pointer">
                            <p className="font-medium text-slate-900 text-sm">
                              {carrera.codCarrera} - {carrera.nombreCarrera}
                            </p>
                            <p className="text-sm text-slate-600">{carrera.descripcionCarrera}</p>
                          </label>
                        </div>
                      ))
                    ) : (
                      <p className="text-slate-600 text-center py-4 text-sm">
                        No hay carreras disponibles para agregar
                      </p>
                    )}
                  </div>
                </div>
              )}

              {accionCarreras === "quitar" && (
                <div>
                  <Label className="text-slate-900 mb-3 block text-sm">
                    Seleccione las carreras que quiere quitar:
                  </Label>
                  <div className="space-y-3 border border-slate-200 rounded-lg p-4">
                    {carrerasDelPuesto.map((carrera) => (
                      <div key={carrera.codCarrera} className="flex items-start space-x-3">
                        <Checkbox
                          id={`quitar-${carrera.codCarrera}`}
                          checked={carrerasSeleccionadas.includes(carrera.codCarrera)}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              setCarrerasSeleccionadas([...carrerasSeleccionadas, carrera.codCarrera])
                            } else {
                              setCarrerasSeleccionadas(carrerasSeleccionadas.filter((c) => c !== carrera.codCarrera))
                            }
                          }}
                        />
                        <label htmlFor={`quitar-${carrera.codCarrera}`} className="flex-1 cursor-pointer">
                          <p className="font-medium text-slate-900 text-sm">
                            {carrera.codCarrera} - {carrera.nombreCarrera}
                          </p>
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {error && (
                <Alert className="bg-red-50 border-red-200">
                  <AlertTriangle className="h-4 w-4 text-red-600" />
                  <AlertDescription className="text-red-800">{error}</AlertDescription>
                </Alert>
              )}

              <div className="flex gap-3 pt-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    if (accionCarreras) {
                      setAccionCarreras(null)
                      setCarrerasSeleccionadas([])
                      setError("")
                    } else {
                      setVista("seleccionarAccion")
                      setError("")
                    }
                  }}
                  className="flex-1"
                >
                  ← Volver
                </Button>
                {accionCarreras && (
                  <Button onClick={handleModificarCarreras} className="flex-1 bg-black hover:bg-slate-800 text-white">
                    Guardar Cambios
                  </Button>
                )}
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h3 className="font-semibold text-blue-900 mb-2 text-sm">Ejemplos para prueba:</h3>
                <ul className="space-y-2 text-blue-800 text-sm">
                  <li className="flex items-start">
                    <span className="mr-2">•</span>
                    <span>Seleccione "Agregar" para asociar nuevas carreras al puesto.</span>
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2">•</span>
                    <span>Seleccione "Quitar" para desasociar carreras existentes.</span>
                  </li>
                </ul>
              </div>
            </div>
          </Card>
        </div>
      </div>
    )
  }

  if (vista === "confirmarBaja") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8 px-8 flex items-center justify-center">
        <div className="w-full max-w-lg">
          <h1 className="text-3xl font-bold text-center mb-8 text-slate-900">Sistema de Prácticas Profesionales</h1>

          <Card className="bg-white px-6 py-3 shadow-sm">
            <div className="flex flex-col items-center mb-4">
              <div className="w-14 h-14 rounded-full bg-red-100 flex items-center justify-center mb-3">
                <Trash2 className="w-7 h-7 text-red-600" />
              </div>
              <h2 className="text-xl font-bold text-slate-900 mb-1">Confirmar Baja</h2>
              <p className="text-slate-600 text-sm">Confirme si desea dar de baja el puesto</p>
            </div>

            <div className="space-y-4">
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <p className="text-red-900 font-semibold mb-2 text-sm">Puesto seleccionado:</p>
                <p className="text-red-800 text-sm">Código: {puestoSeleccionado?.codPuesto}</p>
                <p className="text-red-800 text-sm">Nombre: {puestoSeleccionado?.nombrePuesto}</p>
              </div>

              {error && (
                <Alert className="bg-red-50 border-red-200">
                  <AlertTriangle className="h-4 w-4 text-red-600" />
                  <AlertDescription className="text-red-800">{error}</AlertDescription>
                </Alert>
              )}

              <div className="flex gap-3 pt-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    setVista("lista")
                    setPuestoSeleccionado(null)
                    setError("")
                  }}
                  className="flex-1"
                >
                  Cancelar
                </Button>
                <Button onClick={handleDarDeBaja} className="flex-1 bg-red-600 hover:bg-red-700 text-white">
                  Confirmar
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </div>
    )
  }

  return null
}
