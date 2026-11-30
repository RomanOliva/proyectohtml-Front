import { useState } from 'react'
import { Alert, Form, Modal } from 'react-bootstrap'
import { useForm } from 'react-hook-form'
import { imgbbConfigurado, subirImagen, validarImagen } from '../../services/imagenService'
import Button from '../atoms/Button'
import Image from '../atoms/Image'
import FormField from '../molecules/FormField'

const URL_VALIDA = /^(https?:\/\/|\/)/

function AdminProductoModal({ producto, categorias, guardando, error, onSave, onCancel }) {
  const [subiendo, setSubiendo] = useState(false)
  const [errorImagen, setErrorImagen] = useState(null)
  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm({
    defaultValues: {
      nombre: producto?.nombre ?? '',
      descripcion: producto?.descripcion ?? '',
      precio: producto?.precio ?? '',
      stock: producto?.stock ?? '',
      categoriaId: producto?.categoria?.id ?? '',
      imagen: producto?.imagen ?? '',
    },
  })

  const imagenActual = watch('imagen')

  const elegirArchivo = async (evento) => {
    const archivo = evento.target.files?.[0]
    if (!archivo) return
    setErrorImagen(null)

    const problema = validarImagen(archivo)
    if (problema) {
      setErrorImagen(problema)
      evento.target.value = ''
      return
    }

    setSubiendo(true)
    try {
      const url = await subirImagen(archivo)
      setValue('imagen', url, { shouldValidate: true, shouldDirty: true })
    } catch (err) {
      setErrorImagen(err.message)
    } finally {
      setSubiendo(false)
      evento.target.value = ''
    }
  }

  const enviar = (datos) => onSave({ ...datos, categoriaId: Number(datos.categoriaId) })

  return (
    <Modal
      show
      centered
      size="lg"
      onHide={guardando ? undefined : onCancel}
      backdrop={guardando ? 'static' : true}
      contentClassName="modal-warframe"
    >
      <Form noValidate onSubmit={handleSubmit(enviar)}>
        <Modal.Header closeButton closeVariant="white" closeLabel="Cerrar">
          <Modal.Title>{producto ? 'Editar producto' : 'Nuevo producto'}</Modal.Title>
        </Modal.Header>

        <Modal.Body>
          {error && <Alert variant="danger">{error}</Alert>}

          <FormField
            id="producto-nombre"
            label="Nombre"
            placeholder="Nombre del producto"
            error={errors.nombre?.message}
            {...register('nombre', {
              validate: (v) =>
                (v.trim() !== '' && v.trim().length <= 60) || 'Ingresa un nombre de hasta 60 caracteres.',
            })}
          />

          <FormField
            id="producto-descripcion"
            label="Descripción"
            type="textarea"
            rows={3}
            placeholder="Descripción del producto"
            error={errors.descripcion?.message}
            {...register('descripcion', {
              validate: (v) =>
                (v.trim() !== '' && v.trim().length <= 150) ||
                'Ingresa una descripción de hasta 150 caracteres.',
            })}
          />

          <div className="row">
            <div className="col-md-6">
              <FormField
                id="producto-categoria"
                label="Categoría"
                type="select"
                error={errors.categoriaId?.message}
                {...register('categoriaId', {
                  validate: (v) => v !== '' || 'Selecciona una categoría.',
                })}
              >
                <option value="">Selecciona una categoría</option>
                {categorias.map((c) => (
                  <option key={c.id} value={c.id}>{c.nombre}</option>
                ))}
              </FormField>
            </div>
            <div className="col-md-3">
              <FormField
                id="producto-precio"
                label="Precio (Platinum)"
                type="number"
                placeholder="Ej: 100"
                error={errors.precio?.message}
                {...register('precio', {
                  valueAsNumber: true,
                  validate: (v) => (Number.isInteger(v) && v >= 1 && v <= 3000) || 'Entero entre 1 y 3000.',
                })}
              />
            </div>
            <div className="col-md-3">
              <FormField
                id="producto-stock"
                label="Stock"
                type="number"
                placeholder="Ej: 20"
                error={errors.stock?.message}
                {...register('stock', {
                  valueAsNumber: true,
                  validate: (v) => (Number.isInteger(v) && v >= 0 && v <= 100000) || 'Entero entre 0 y 100000.',
                })}
              />
            </div>
          </div>

          {imgbbConfigurado() && (
            <FormField
              id="producto-archivo"
              label="Subir imagen (JPG, PNG, WEBP o GIF, máx. 5 MB)"
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              disabled={subiendo || guardando}
              onChange={elegirArchivo}
              error={errorImagen}
            />
          )}
          {subiendo && <p className="text-info">Subiendo imagen...</p>}

          <FormField
            id="producto-imagen"
            label="URL de la imagen (opcional)"
            placeholder="https://..."
            error={errors.imagen?.message}
            {...register('imagen', {
              validate: (v) => {
                if (v.trim() === '') return true
                if (v.trim().length > 255) return 'Máximo 255 caracteres.'
                return URL_VALIDA.test(v.trim()) || 'Debe empezar con http:// o https://'
              },
            })}
          />

          {imagenActual?.trim() && (
            <Image src={imagenActual.trim()} alt="Vista previa" className="admin-thumb imagen-previa" />
          )}
        </Modal.Body>

        <Modal.Footer>
          <Button type="button" variant="outline-light" disabled={guardando} onClick={onCancel}>
            Cancelar
          </Button>
          <Button type="submit" variant="info" disabled={guardando || subiendo}>
            {guardando ? 'Guardando...' : 'Guardar'}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  )
}

export default AdminProductoModal
