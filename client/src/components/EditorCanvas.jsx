import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef
} from "react";

import {
  Canvas,
  FabricImage,
  IText,
  Rect,
  Circle as FabricCircle,
  Line,
  PencilBrush
} from "fabric";


const EditorCanvas =
  forwardRef(function EditorCanvas(
    {
      activeTool,
      zoom,
      brushSize,
      brushColor,
      brushOpacity,
      onObjectAdded,
      onSelectionChange
    },
    ref
  ) {

    const elementRef =
      useRef(null);

    const canvasRef =
      useRef(null);

    const containerRef =
      useRef(null);


    /*
     * Internal layer registry.
     */
    const layersRef =
      useRef([]);


    useImperativeHandle(
      ref,
      () => ({

        addImage,

        addText,

        addRectangle,

        addCircle,

        addLine,

        addEmptyLayer,

        deleteSelected,

        duplicateSelected,

        selectLayer,

        toggleLayerVisibility,

        setTool,

        setZoom,

        fitToScreen,

        setBrushSize,

        setBrushColor,

        setBrushOpacity,

        setSelectedOpacity,

        rotateSelected,

        getState,

        restoreState,

        exportImage

      })
    );


    /*
     * Initialize Fabric canvas.
     */
    useEffect(() => {

      if (!elementRef.current) {
        return;
      }

      const canvas =
        new Canvas(
          elementRef.current,
          {
            width: 1000,
            height: 650,
            backgroundColor:
              "transparent",
            preserveObjectStacking:
              true,
            selection: true
          }
        );


      canvasRef.current =
        canvas;


      /*
       * Selection events.
       */
      canvas.on(
        "selection:created",
        handleSelection
      );

      canvas.on(
        "selection:updated",
        handleSelection
      );

      canvas.on(
        "selection:cleared",
        () =>
          onSelectionChange(null)
      );


      /*
       * Object modified.
       */
      canvas.on(
        "object:modified",
        () => {

          const active =
            canvas.getActiveObject();

          if (!active) return;

          updateLayerFromObject(
            active
          );

          onSelectionChange(
            getLayerFromObject(
              active
            )
          );

        }
      );


      /*
       * Drawing.
       */
      canvas.on(
        "path:created",
        (event) => {

          const path =
            event.path;

          if (!path) return;

          const layer =
            createLayer(
              path,
              "drawing",
              "Brush Stroke"
            );

          layersRef.current.push(
            layer
          );

          onObjectAdded(
            layer
          );

        }
      );


      return () => {

        canvas.dispose();

        canvasRef.current =
          null;

      };

    }, []);


    /*
     * Handle selection.
     */
    function handleSelection(event) {

      const object =
        event.selected?.[0];

      if (!object) {
        onSelectionChange(null);
        return;
      }

      onSelectionChange(
        getLayerFromObject(
          object
        )
      );
    }


    /*
     * Generate IDs.
     */
    function generateId() {

      return (
        "layer_" +
        Date.now() +
        "_" +
        Math.random()
          .toString(36)
          .slice(2, 8)
      );
    }


    /*
     * Create layer metadata.
     */
    function createLayer(
      object,
      type,
      name
    ) {

      const id =
        generateId();

      object.set({
        layerId: id
      });

      return {

        id,

        name:
          name ||
          type,

        type,

        visible: true,

        opacity:
          object.opacity ??
          1,

        object

      };

    }


    /*
     * Get metadata from Fabric object.
     */
    function getLayerFromObject(
      object
    ) {

      if (!object) return null;

      return layersRef.current
        .find(
          (layer) =>
            layer.id ===
            object.layerId
        ) || null;

    }


    /*
     * Update metadata.
     */
    function updateLayerFromObject(
      object
    ) {

      const layer =
        getLayerFromObject(
          object
        );

      if (!layer) return;

      layer.opacity =
        object.opacity ??
        1;

      layer.object =
        object;

    }


    /*
     * Add image.
     */
    async function addImage(file) {

      if (!file) return;

      const allowed = [
        "image/png",
        "image/jpeg",
        "image/webp"
      ];

      if (
        !allowed.includes(
          file.type
        )
      ) {

        alert(
          "Please use PNG, JPEG, or WebP."
        );

        return;

      }


      const dataUrl =
        await fileToDataURL(
          file
        );


      const image =
        await FabricImage.fromURL(
          dataUrl
        );


      const canvas =
        canvasRef.current;

      if (!canvas) return;


      const maxWidth =
        canvas.getWidth() *
        0.8;

      const maxHeight =
        canvas.getHeight() *
        0.8;


      const scaleX =
        maxWidth /
        image.width;

      const scaleY =
        maxHeight /
        image.height;

      const scale =
        Math.min(
          1,
          scaleX,
          scaleY
        );


      image.set({

        left:
          (
            canvas.getWidth() -
            image.width * scale
          ) / 2,

        top:
          (
            canvas.getHeight() -
            image.height * scale
          ) / 2,

        scaleX:
          scale,

        scaleY:
          scale,

        selectable:
          true,

        evented:
          true

      });


      const layer =
        createLayer(
          image,
          "image",
          file.name
        );


      layer.thumbnail =
        dataUrl;


      layersRef.current.push(
        layer
      );


      canvas.add(image);

      canvas.setActiveObject(
        image
      );

      canvas.requestRenderAll();


      onObjectAdded(
        layer
      );

    }


    /*
     * Add text.
     */
    function addText(
      text
    ) {

      const canvas =
        canvasRef.current;

      if (!canvas) return null;


      const object =
        new IText(
          text,
          {
            left: 300,
            top: 250,
            fill: "#E5E7EB",
            fontSize: 48,
            fontFamily:
              "Arial",
            fontWeight:
              "600",
            padding: 8
          }
        );


      const layer =
        createLayer(
          object,
          "text",
          "Text"
        );


      layersRef.current.push(
        layer
      );


      canvas.add(object);

      canvas.setActiveObject(
        object
      );

      canvas.requestRenderAll();


      return layer;

    }


    /*
     * Rectangle.
     */
    function addRectangle() {

      const canvas =
        canvasRef.current;

      if (!canvas) return null;


      const object =
        new Rect({

          left: 350,

          top: 250,

          width: 220,

          height: 140,

          fill:
            "rgba(16,185,129,0.35)",

          stroke:
            "#34D399",

          strokeWidth: 2,

          rx: 8,

          ry: 8

        });


      const layer =
        createLayer(
          object,
          "shape",
          "Rectangle"
        );


      layersRef.current.push(
        layer
      );


      canvas.add(object);

      canvas.setActiveObject(
        object
      );

      canvas.requestRenderAll();


      return layer;

    }


    /*
     * Circle.
     */
    function addCircle() {

      const canvas =
        canvasRef.current;

      if (!canvas) return null;


      const object =
        new FabricCircle({

          left: 400,

          top: 250,

          radius: 80,

          fill:
            "rgba(52,211,153,0.30)",

          stroke:
            "#C0C7CE",

          strokeWidth: 2

        });


      const layer =
        createLayer(
          object,
          "shape",
          "Circle"
        );


      layersRef.current.push(
        layer
      );


      canvas.add(object);

      canvas.setActiveObject(
        object
      );

      canvas.requestRenderAll();


      return layer;

    }


    /*
     * Line.
     */
    function addLine() {

      const canvas =
        canvasRef.current;

      if (!canvas) return null;


      const object =
        new Line(
          [
            300,
            300,
            600,
            300
          ],
          {
            stroke:
              "#C0C7CE",

            strokeWidth:
              5,

            selectable:
              true
          }
        );


      const layer =
        createLayer(
          object,
          "shape",
          "Line"
        );


      layersRef.current.push(
        layer
      );


      canvas.add(object);

      canvas.setActiveObject(
        object
      );

      canvas.requestRenderAll();


      return layer;

    }


    /*
     * Empty layer.
     */
    function addEmptyLayer() {

      const canvas =
        canvasRef.current;

      if (!canvas) return null;


      /*
       * Fabric has no visual representation
       * for an empty layer, so we maintain
       * metadata until an object is added.
       */

      const layer = {

        id:
          generateId(),

        name:
          "Empty Layer",

        type:
          "layer",

        visible:
          true,

        opacity:
          1,

        object:
          null

      };


      layersRef.current.push(
        layer
      );


      onObjectAdded(
        layer
      );


      return layer;

    }


    /*
     * Delete selected object.
     */
    function deleteSelected() {

      const canvas =
        canvasRef.current;

      if (!canvas) return false;


      const object =
        canvas.getActiveObject();

      if (!object) return false;


      const layer =
        getLayerFromObject(
          object
        );


      canvas.remove(
        object
      );

      canvas.discardActiveObject();

      canvas.requestRenderAll();


      if (layer) {

        layersRef.current =
          layersRef.current.filter(
            (item) =>
              item.id !==
              layer.id
          );

      }


      return true;

    }


    /*
     * Duplicate.
     */
    async function duplicateSelected() {

      const canvas =
        canvasRef.current;

      if (!canvas) return null;


      const object =
        canvas.getActiveObject();

      if (!object) return null;


      const clone =
        await object.clone();


      clone.set({

        left:
          (object.left || 0) +
          25,

        top:
          (object.top || 0) +
          25

      });


      const originalLayer =
        getLayerFromObject(
          object
        );


      const layer =
        createLayer(

          clone,

          originalLayer?.type ||
            "object",

          (
            originalLayer?.name ||
            "Layer"
          ) +
            " Copy"

        );


      if (
        originalLayer?.thumbnail
      ) {

        layer.thumbnail =
          originalLayer.thumbnail;

      }


      layersRef.current.push(
        layer
      );


      canvas.add(clone);

      canvas.setActiveObject(
        clone
      );

      canvas.requestRenderAll();


      return layer;

    }


    /*
     * Select layer.
     */
    function selectLayer(
      id
    ) {

      const canvas =
        canvasRef.current;

      if (!canvas) return;


      const layer =
        layersRef.current
          .find(
            (item) =>
              item.id === id
          );


      if (
        !layer ||
        !layer.object
      ) return;


      canvas.setActiveObject(
        layer.object
      );

      canvas.requestRenderAll();

    }


    /*
     * Visibility.
     */
    function toggleLayerVisibility(
      id
    ) {

      const layer =
        layersRef.current
          .find(
            (item) =>
              item.id === id
          );


      if (!layer) return;


      layer.visible =
        !layer.visible;


      if (layer.object) {

        layer.object.visible =
          layer.visible;

      }


      canvasRef.current
        ?.requestRenderAll();

    }


    /*
     * Set active tool.
     */
    function setTool(
      tool
    ) {

      const canvas =
        canvasRef.current;

      if (!canvas) return;


      canvas.isDrawingMode =
        tool === "brush" ||
        tool === "eraser";


      if (
        canvas.isDrawingMode
      ) {

        const brush =
          new PencilBrush(
            canvas
          );

        brush.width =
          brushSize;

        brush.opacity =
          brushOpacity;


        if (
          tool === "eraser"
        ) {

          /*
           * Fabric's standard PencilBrush
           * doesn't provide a true destructive
           * eraser. We therefore use a white/
           * transparent-looking drawing mode
           * for now.
           *
           * A proper pixel eraser will be
           * implemented with the raster layer
           * system in the next canvas phase.
           */

          brush.color =
            "rgba(0,0,0,0)";

        } else {

          brush.color =
            brushColor;

        }


        canvas.freeDrawingBrush =
          brush;

      }

      else {

        canvas.isDrawingMode =
          false;

      }


      canvas.selection =
        tool === "select";

    }


    /*
     * Zoom.
     */
    function setZoom(
      value
    ) {

      const canvas =
        canvasRef.current;

      if (!canvas) return;


      canvas.setZoom(
        value
      );

      canvas.requestRenderAll();

    }


    /*
     * Fit.
     */
    function fitToScreen() {

      const canvas =
        canvasRef.current;

      if (!canvas) return;


      canvas.setZoom(
        1
      );

      canvas.viewportTransform =
        [1, 0, 0, 1, 0, 0];

      canvas.requestRenderAll();

    }


    /*
     * Brush settings.
     */
    function setBrushSize(
      size
    ) {

      if (
        canvasRef.current
          ?.freeDrawingBrush
      ) {

        canvasRef.current
          .freeDrawingBrush
          .width = size;

      }

    }


    function setBrushColor(
      color
    ) {

      if (
        canvasRef.current
          ?.freeDrawingBrush
      ) {

        canvasRef.current
          .freeDrawingBrush
          .color = color;

      }

    }


    function setBrushOpacity(
      value
    ) {

      if (
        canvasRef.current
          ?.freeDrawingBrush
      ) {

        canvasRef.current
          .freeDrawingBrush
          .opacity =
          value;

      }

    }


    /*
     * Opacity.
     */
    function setSelectedOpacity(
      value
    ) {

      const canvas =
        canvasRef.current;

      if (!canvas) return;


      const object =
        canvas.getActiveObject();

      if (!object) return;


      object.set({
        opacity:
          value
      });


      updateLayerFromObject(
        object
      );


      canvas.requestRenderAll();

    }


    /*
     * Rotation.
     */
    function rotateSelected(
      degrees
    ) {

      const canvas =
        canvasRef.current;

      if (!canvas) return;


      const object =
        canvas.getActiveObject();

      if (!object) return;


      object.rotate(
        (
          object.angle || 0
        ) + degrees
      );


      canvas.requestRenderAll();

    }


    /*
     * State.
     */
    function getState() {

      const canvas =
        canvasRef.current;

      if (!canvas) {
        return null;
      }


      return canvas.toJSON([
        "layerId"
      ]);

    }


    /*
     * Restore state.
     */
    async function restoreState(
      state
    ) {

      const canvas =
        canvasRef.current;

      if (
        !canvas ||
        !state
      ) return;


      await canvas.loadFromJSON(
        state
      );

      canvas.requestRenderAll();

    }


    /*
     * Export.
     */
    function exportImage(
      format
    ) {

      const canvas =
        canvasRef.current;

      if (!canvas) return;


      const multiplier =
        1;


      const mimeType =
        format === "jpg" ||
        format === "jpeg"

          ? "image/jpeg"

          : format === "webp"

            ? "image/webp"

            : "image/png";


      const data =
        canvas.toDataURL({

          format:
            format === "jpg"
              ? "jpeg"
              : format,

          multiplier,

          quality:
            0.95

        });


      const link =
        document.createElement(
          "a"
        );


      link.href =
        data;

      link.download =
        "emerald-studio." +
        (
          format === "jpeg"
            ? "jpg"
            : format
        );


      link.click();

    }


    return (

      <div
        ref={containerRef}
        className="fabric-wrapper"
      >

        <div className="checkerboard">

          <canvas
            ref={elementRef}
          />

        </div>

      </div>

    );

  });


/*
 * Convert File → Data URL.
 */
function fileToDataURL(
  file
) {

  return new Promise(
    (resolve, reject) => {

      const reader =
        new FileReader();

      reader.onload =
        () =>
          resolve(
            reader.result
          );

      reader.onerror =
        reject;

      reader.readAsDataURL(
        file
      );

    }
  );

}


export default EditorCanvas;