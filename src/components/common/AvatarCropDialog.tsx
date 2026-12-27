import { useCallback, useState } from "react";
import Cropper, { type Area } from "react-easy-crop";
import { Loader2, ZoomIn, ZoomOut } from "lucide-react";
import { cropSquareImage } from "@/lib/image";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type AvatarCropDialogProps = {
  open: boolean;
  imageSrc: string | null;
  saving?: boolean;
  onClose: () => void;
  onSave: (file: File) => Promise<void> | void;
};

export function AvatarCropDialog({
  open,
  imageSrc,
  saving = false,
  onClose,
  onSave,
}: AvatarCropDialogProps) {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedPixels, setCroppedPixels] = useState<Area | null>(null);
  const [processing, setProcessing] = useState(false);

  const onCropComplete = useCallback((_area: Area, pixels: Area) => {
    setCroppedPixels(pixels);
  }, []);

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen && !saving && !processing) {
      setCrop({ x: 0, y: 0 });
      setZoom(1);
      setCroppedPixels(null);
      onClose();
    }
  };

  const handleConfirm = async () => {
    if (!imageSrc || !croppedPixels) return;
    setProcessing(true);
    try {
      const file = await cropSquareImage(imageSrc, croppedPixels, 512);
      await onSave(file);
      setCrop({ x: 0, y: 0 });
      setZoom(1);
      setCroppedPixels(null);
    } finally {
      setProcessing(false);
    }
  };

  const busy = saving || processing;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader className="text-start sm:text-start">
          <DialogTitle>تعديل الصورة الشخصية</DialogTitle>
          <DialogDescription>اسحب الصورة وكبّرها أو صغّرها لضبطها</DialogDescription>
        </DialogHeader>

        <div className="relative h-72 w-full overflow-hidden rounded-xl bg-black/90 sm:h-80">
          {imageSrc && (
            <Cropper
              image={imageSrc}
              crop={crop}
              zoom={zoom}
              aspect={1}
              cropShape="round"
              showGrid={false}
              onCropChange={setCrop}
              onZoomChange={setZoom}
              onCropComplete={onCropComplete}
            />
          )}
        </div>

        <div className="flex items-center gap-3 px-1">
          <ZoomOut className="size-4 shrink-0 text-muted-foreground" />
          <input
            type="range"
            aria-label="تكبير أو تصغير الصورة"
            min={1}
            max={3}
            step={0.05}
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
            className="h-2 w-full cursor-pointer accent-primary"
          />
          <ZoomIn className="size-4 shrink-0 text-muted-foreground" />
        </div>

        <DialogFooter className="gap-2 sm:gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => handleOpenChange(false)}
            disabled={busy}
          >
            إلغاء
          </Button>
          <Button
            type="button"
            onClick={() => void handleConfirm()}
            disabled={busy || !croppedPixels}
          >
            {busy && <Loader2 className="size-4 animate-spin" />}
            حفظ الصورة
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
