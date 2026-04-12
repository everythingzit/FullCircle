import { useRef, useEffect, useMemo } from 'react'
import { ImagePlus, X } from 'lucide-react'
import styles from './PhotoUploader.module.css'

const MAX_PHOTOS = 4

interface PhotoUploaderProps {
  files: File[]
  onChange: (files: File[]) => void
}

export default function PhotoUploader({ files, onChange }: PhotoUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null)

  const previewUrls = useMemo(
    () => files.map(f => URL.createObjectURL(f)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [files]
  )

  useEffect(() => {
    return () => { previewUrls.forEach(url => URL.revokeObjectURL(url)) }
  }, [previewUrls])

  function handleSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(e.target.files ?? [])
    const merged = [...files, ...selected].slice(0, MAX_PHOTOS)
    onChange(merged)
    if (inputRef.current) inputRef.current.value = ''
  }

  function remove(i: number) {
    onChange(files.filter((_, idx) => idx !== i))
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.grid}>
        {previewUrls.map((url, i) => (
          <div key={i} className={styles.preview}>
            <img src={url} alt="" className={styles.previewImg} />
            <button
              type="button"
              className={styles.removeBtn}
              onClick={() => remove(i)}
              aria-label="Remove photo"
            >
              <X size={12} />
            </button>
          </div>
        ))}

        {files.length < MAX_PHOTOS && (
          <button
            type="button"
            className={styles.addBtn}
            onClick={() => inputRef.current?.click()}
          >
            <ImagePlus size={20} strokeWidth={1.5} />
            <span>{files.length === 0 ? 'Add photos' : 'Add more'}</span>
          </button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className={styles.hiddenInput}
        onChange={handleSelect}
      />

      <p className={styles.hint}>
        Up to {MAX_PHOTOS} photos. Photos are optional for the demo.
      </p>
    </div>
  )
}
