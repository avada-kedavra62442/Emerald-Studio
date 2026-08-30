import React, {
  useCallback,
  useEffect,
  useRef,
  useState
} from "react";

import {
  Upload,
  Download,
  Undo2,
  Redo2,
  MousePointer2,
  Hand,
  ZoomIn,
  ZoomOut,
  Type,
  Square,
  Circle,
  Minus,
  Brush,
  Eraser,
  Crop,
  Sparkles,
  Layers3,
  SlidersHorizontal,
  Trash2,
  Copy,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  Plus,
  RotateCcw
} from "lucide-react";

import EditorCanvas from "./components/EditorCanvas";


const DEFAULT_PROJECT_NAME =
  "Untitled Project";


function App() {

  const canvasRef = useRef(null);

  const [projectName, setProjectName] =
    useState(DEFAULT_PROJECT_NAME);

  const [activeTool, setActiveTool] =
    useState("select");

  const [zoom, setZoom] =
    useState(1);

  const [layers, setLayers] =
    useState([]);

  const [selectedLayerId, setSelectedLayerId] =
    useState(null);

  const [history, setHistory] =
    useState([]);

  const [historyIndex, setHistoryIndex] =
    useState(-1);

  const [brushSize, setBrushSize] =
    useState(20);

  const [brushColor, setBrushColor] =
    useState("#10B981");

  const [brushOpacity, setBrushOpacity] =
    useState(1);

  const [showLayers, setShowLayers] =
    useState(true);

  const [showProperties, setShowProperties] =
    useState(true);

  const [opacity, setOpacity] =
    useState(1);


  /*
   * Add a history snapshot.
   */
  const pushHistory = useCallback(
    (snapshot) => {

      setHistory((previous) => {

        const trimmed =
          previous.slice(
            0,
            historyIndex + 1
          );

        return [
          ...trimmed,
          snapshot
        ];
      });

      setHistoryIndex(
        (previous) =>
          previous + 1
      );
    },
    [historyIndex]
  );


  /*
   * Undo.
   */
  const handleUndo = useCallback(() => {

    if (historyIndex <= 0) {
      return;
    }

    const previousIndex =
      historyIndex - 1;

    setHistoryIndex(
      previousIndex
    );

    const snapshot =
      history[previousIndex];

    if (
      snapshot &&
      canvasRef.current
    ) {
      canvasRef.current.restoreState(
        snapshot
      );
    }

  }, [history, historyIndex]);


  /*
   * Redo.
   */
  const handleRedo = useCallback(() => {

    if (
      historyIndex >=
      history.length - 1
    ) {
      return;
    }

    const nextIndex =
      historyIndex + 1;

    setHistoryIndex(
      nextIndex
    );

    const snapshot =
      history[nextIndex];

    if (
      snapshot &&
      canvasRef.current
    ) {
      canvasRef.current.restoreState(
        snapshot
      );
    }

  }, [history, historyIndex]);


  /*
   * Keyboard shortcuts.
   */
  useEffect(() => {

    const handleKeyDown =
      (event) => {

        const modifier =
          event.ctrlKey ||
          event.metaKey;

        if (
          modifier &&
          event.key.toLowerCase() === "z"
        ) {

          event.preventDefault();

          if (event.shiftKey) {
            handleRedo();
          } else {
            handleUndo();
          }
        }

        if (
          event.key === "Delete" ||
          event.key === "Backspace"
        ) {

          const active =
            document.activeElement;

          const isTyping =
            active?.tagName === "INPUT" ||
            active?.tagName === "TEXTAREA" ||
            active?.isContentEditable;

          if (!isTyping) {

            event.preventDefault();

            canvasRef.current?.deleteSelected();
          }
        }
      };


    window.addEventListener(
      "keydown",
      handleKeyDown
    );


    return () =>
      window.removeEventListener(
        "keydown",
        handleKeyDown
      );

  }, [
    handleUndo,
    handleRedo
  ]);


  /*
   * Add object layer.
   */
  const handleObjectAdded =
    useCallback((layer) => {

      setLayers(
        (previous) => [
          ...previous,
          layer
        ]
      );

      setSelectedLayerId(
        layer.id
      );

      setTimeout(() => {

        if (canvasRef.current) {

          pushHistory(
            canvasRef.current
              .getState()
          );

        }

      }, 0);

    }, [pushHistory]);


  /*
   * Selection change.
   */
  const handleSelectionChange =
    useCallback((layer) => {

      setSelectedLayerId(
        layer?.id || null
      );

      if (layer?.opacity != null) {
        setOpacity(
          layer.opacity
        );
      }

    }, []);


  /*
   * Delete selected layer.
   */
  const deleteSelected = () => {

    const deleted =
      canvasRef.current
        ?.deleteSelected();

    if (!deleted) return;

    setLayers(
      (previous) =>
        previous.filter(
          (layer) =>
            layer.id !==
            selectedLayerId
        )
    );

    setSelectedLayerId(null);

    pushHistory(
      canvasRef.current.getState()
    );
  };


  /*
   * Duplicate selected.
   */
  const duplicateSelected = () => {

    const layer =
      canvasRef.current
        ?.duplicateSelected();

    if (!layer) return;

    setLayers(
      (previous) => [
        ...previous,
        layer
      ]
    );

    setSelectedLayerId(
      layer.id
    );

    pushHistory(
      canvasRef.current.getState()
    );
  };


  /*
   * Upload image.
   */
  const handleUpload =
    (event) => {

      const file =
        event.target.files?.[0];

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
          "Please upload a PNG, JPEG, or WebP image."
        );

        return;
      }

      if (
        file.size >
        25 * 1024 * 1024
      ) {

        alert(
          "Maximum image size is 25 MB."
        );

        return;
      }

      canvasRef.current
        ?.addImage(file);
    };


  /*
   * Add text.
   */
  const addText = () => {

    const layer =
      canvasRef.current
        ?.addText(
          "Emerald Studio"
        );

    if (!layer) return;

    setLayers(
      (previous) => [
        ...previous,
        layer
      ]
    );

    setSelectedLayerId(
      layer.id
    );

    pushHistory(
      canvasRef.current.getState()
    );
  };


  /*
   * Add rectangle.
   */
  const addRectangle = () => {

    const layer =
      canvasRef.current
        ?.addRectangle();

    if (!layer) return;

    setLayers(
      (previous) => [
        ...previous,
        layer
      ]
    );

    setSelectedLayerId(
      layer.id
    );

    pushHistory(
      canvasRef.current.getState()
    );
  };


  /*
   * Add circle.
   */
  const addCircle = () => {

    const layer =
      canvasRef.current
        ?.addCircle();

    if (!layer) return;

    setLayers(
      (previous) => [
        ...previous,
        layer
      ]
    );

    setSelectedLayerId(
      layer.id
    );

    pushHistory(
      canvasRef.current.getState()
    );
  };


  /*
   * Add line.
   */
  const addLine = () => {

    const layer =
      canvasRef.current
        ?.addLine();

    if (!layer) return;

    setLayers(
      (previous) => [
        ...previous,
        layer
      ]
    );

    setSelectedLayerId(
      layer.id
    );

    pushHistory(
      canvasRef.current.getState()
    );
  };


  /*
   * Tool selection.
   */
  const selectTool = (tool) => {

    setActiveTool(tool);

    canvasRef.current
      ?.setTool(tool);
  };


  /*
   * Zoom controls.
   */
  const zoomIn = () => {

    const value =
      Math.min(
        4,
        zoom + 0.1
      );

    setZoom(value);

    canvasRef.current
      ?.setZoom(value);
  };


  const zoomOut = () => {

    const value =
      Math.max(
        0.1,
        zoom - 0.1
      );

    setZoom(value);

    canvasRef.current
      ?.setZoom(value);
  };


  const fitCanvas = () => {

    setZoom(1);

    canvasRef.current
      ?.fitToScreen();
  };


  /*
   * Opacity.
   */
  const changeOpacity =
    (value) => {

      setOpacity(value);

      canvasRef.current
        ?.setSelectedOpacity(
          value
        );

      pushHistory(
        canvasRef.current.getState()
      );
    };


  /*
   * Export.
   */
  const exportImage =
    (format = "png") => {

      canvasRef.current
        ?.exportImage(format);
    };


  return (

    <div className="app-shell">

      {/* TOP BAR */}

      <header className="topbar">

        <div className="brand">

          <div className="brand-mark">
            ES
          </div>

          <div>
            <div className="brand-name">
              Emerald Studio
            </div>

            <div className="brand-subtitle">
              AI Creative Suite
            </div>
          </div>

        </div>


        <nav className="menu-bar">

          <button>File</button>
          <button>Edit</button>
          <button>Image</button>
          <button>Layer</button>
          <button>Select</button>
          <button>Filter</button>
          <button>View</button>

        </nav>


        <div className="top-actions">

          <button
            className="icon-button"
            onClick={handleUndo}
            disabled={
              historyIndex <= 0
            }
            title="Undo"
          >
            <Undo2 size={18}/>
          </button>

          <button
            className="icon-button"
            onClick={handleRedo}
            disabled={
              historyIndex >=
              history.length - 1
            }
            title="Redo"
          >
            <Redo2 size={18}/>
          </button>


          <input
            className="project-name"
            value={projectName}
            onChange={(event) =>
              setProjectName(
                event.target.value
              )
            }
          />


          <button
            className="ai-button"
          >
            <Sparkles size={17}/>
            Generate with AI
          </button>


          <button
            className="export-button"
            onClick={() =>
              exportImage("png")
            }
          >
            <Download size={17}/>
            Export
          </button>

        </div>

      </header>


      {/* MAIN WORKSPACE */}

      <main className="workspace">


        {/* LEFT TOOLBAR */}

        <aside className="toolbar">

          <div className="tool-group">

            <ToolButton
              icon={<MousePointer2/>}
              label="Move / Select"
              active={
                activeTool ===
                "select"
              }
              onClick={() =>
                selectTool("select")
              }
            />

            <ToolButton
              icon={<Crop/>}
              label="Crop"
              active={
                activeTool ===
                "crop"
              }
              onClick={() =>
                selectTool("crop")
              }
            />

            <ToolButton
              icon={<Brush/>}
              label="Brush"
              active={
                activeTool ===
                "brush"
              }
              onClick={() =>
                selectTool("brush")
              }
            />

            <ToolButton
              icon={<Eraser/>}
              label="Eraser"
              active={
                activeTool ===
                "eraser"
              }
              onClick={() =>
                selectTool("eraser")
              }
            />

          </div>


          <div className="tool-divider"/>


          <div className="tool-group">

            <ToolButton
              icon={<Type/>}
              label="Text"
              onClick={addText}
            />

            <ToolButton
              icon={<Square/>}
              label="Rectangle"
              onClick={addRectangle}
            />

            <ToolButton
              icon={<Circle/>}
              label="Circle"
              onClick={addCircle}
            />

            <ToolButton
              icon={<Minus/>}
              label="Line"
              onClick={addLine}
            />

          </div>


          <div className="tool-divider"/>


          <div className="tool-group">

            <ToolButton
              icon={<Hand/>}
              label="Pan"
              active={
                activeTool ===
                "pan"
              }
              onClick={() =>
                selectTool("pan")
              }
            />

            <ToolButton
              icon={<ZoomIn/>}
              label="Zoom In"
              onClick={zoomIn}
            />

            <ToolButton
              icon={<ZoomOut/>}
              label="Zoom Out"
              onClick={zoomOut}
            />

          </div>


          <div className="toolbar-bottom">

            <label
              className="upload-button"
              title="Upload image"
            >

              <Upload size={18}/>

              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={
                  handleUpload
                }
                hidden
              />

            </label>

          </div>

        </aside>


        {/* CANVAS AREA */}

        <section className="canvas-workspace">

          <div className="canvas-toolbar">

            <div className="canvas-info">

              <span className="status-dot"/>

              <span>
                {projectName}
              </span>

            </div>


            <div className="canvas-controls">

              <button
                onClick={zoomOut}
              >
                <ZoomOut size={15}/>
              </button>

              <span>
                {Math.round(
                  zoom * 100
                )}%
              </span>

              <button
                onClick={zoomIn}
              >
                <ZoomIn size={15}/>
              </button>

              <button
                onClick={fitCanvas}
              >
                Fit
              </button>

            </div>

          </div>


          <div
            className="canvas-container"
            onDragOver={(event) =>
              event.preventDefault()
            }
            onDrop={(event) => {

              event.preventDefault();

              const file =
                event.dataTransfer
                  .files?.[0];

              if (!file) return;

              canvasRef.current
                ?.addImage(file);

            }}
          >

            <EditorCanvas
              ref={canvasRef}
              activeTool={
                activeTool
              }
              zoom={zoom}
              brushSize={
                brushSize
              }
              brushColor={
                brushColor
              }
              brushOpacity={
                brushOpacity
              }
              onObjectAdded={
                handleObjectAdded
              }
              onSelectionChange={
                handleSelectionChange
              }
            />

          </div>

        </section>


        {/* RIGHT PANELS */}

        <aside className="right-sidebar">


          {/* PROPERTIES */}

          {showProperties && (

            <section className="panel">

              <div className="panel-header">

                <div className="panel-title">

                  <SlidersHorizontal
                    size={16}
                  />

                  Properties

                </div>

              </div>


              <div className="panel-content">

                <div className="property-row">

                  <span>
                    Opacity
                  </span>

                  <span>
                    {Math.round(
                      opacity * 100
                    )}%
                  </span>

                </div>

                <input
                  className="range"
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={
                    opacity
                  }
                  onChange={(event) =>
                    changeOpacity(
                      Number(
                        event.target.value
                      )
                    )
                  }
                />


                <div className="property-actions">

                  <button
                    onClick={() =>
                      canvasRef.current
                        ?.rotateSelected(
                          -15
                        )
                    }
                  >
                    ↶ 15°
                  </button>

                  <button
                    onClick={() =>
                      canvasRef.current
                        ?.rotateSelected(
                          15
                        )
                    }
                  >
                    ↷ 15°
                  </button>

                </div>

              </div>

            </section>

          )}


          {/* LAYERS */}

          {showLayers && (

            <section className="panel layers-panel">

              <div className="panel-header">

                <div className="panel-title">

                  <Layers3
                    size={16}
                  />

                  Layers

                </div>


                <button
                  className="small-icon"
                  onClick={() =>
                    canvasRef.current
                      ?.addEmptyLayer()
                  }
                  title="New layer"
                >
                  <Plus size={16}/>
                </button>

              </div>


              <div className="layers-list">

                {layers.length === 0 ? (

                  <div className="empty-layers">

                    <Layers3
                      size={28}
                    />

                    <span>
                      No layers yet
                    </span>

                    <small>
                      Upload an image or add an object
                    </small>

                  </div>

                ) : (

                  [...layers]
                    .reverse()
                    .map((layer) => (

                      <div
                        key={
                          layer.id
                        }
                        className={
                          "layer-item " +
                          (
                            selectedLayerId ===
                            layer.id
                              ? "selected"
                              : ""
                          )
                        }
                        onClick={() => {

                          setSelectedLayerId(
                            layer.id
                          );

                          canvasRef.current
                            ?.selectLayer(
                              layer.id
                            );

                        }}
                      >

                        <div className="layer-thumb">

                          {layer.type ===
                          "image" ? (
                            <img
                              src={
                                layer.thumbnail
                              }
                              alt=""
                            />
                          ) : (
                            <span>
                              {layer.type ===
                              "text"
                                ? "T"
                                : "◇"}
                            </span>
                          )}

                        </div>


                        <div className="layer-info">

                          <div className="layer-name">

                            {layer.name}

                          </div>

                          <div className="layer-type">

                            {layer.type}

                          </div>

                        </div>


                        <button
                          className="layer-visibility"
                          onClick={(event) => {

                            event.stopPropagation();

                            canvasRef.current
                              ?.toggleLayerVisibility(
                                layer.id
                              );

                          }}
                        >
                          {layer.visible !== false
                            ? <Eye size={15}/>
                            : <EyeOff size={15}/>
                          }
                        </button>

                      </div>

                    ))

                )}

              </div>


              <div className="layer-actions">

                <button
                  onClick={
                    duplicateSelected
                  }
                  title="Duplicate"
                >
                  <Copy size={15}/>
                </button>

                <button
                  onClick={
                    deleteSelected
                  }
                  title="Delete"
                >
                  <Trash2 size={15}/>
                </button>

              </div>

            </section>

          )}


          {/* BRUSH SETTINGS */}

          {(activeTool === "brush" ||
            activeTool === "eraser") && (

            <section className="panel">

              <div className="panel-header">

                <div className="panel-title">

                  <Brush size={16}/>

                  Brush

                </div>

              </div>


              <div className="panel-content">

                <div className="property-row">

                  <span>
                    Size
                  </span>

                  <span>
                    {brushSize}px
                  </span>

                </div>

                <input
                  className="range"
                  type="range"
                  min="1"
                  max="200"
                  value={
                    brushSize
                  }
                  onChange={(event) => {

                    const value =
                      Number(
                        event.target.value
                      );

                    setBrushSize(value);

                    canvasRef.current
                      ?.setBrushSize(
                        value
                      );

                  }}
                />


                <div className="property-row">

                  <span>
                    Opacity
                  </span>

                  <span>
                    {Math.round(
                      brushOpacity * 100
                    )}%
                  </span>

                </div>


                <input
                  className="range"
                  type="range"
                  min="0.05"
                  max="1"
                  step="0.05"
                  value={
                    brushOpacity
                  }
                  onChange={(event) => {

                    const value =
                      Number(
                        event.target.value
                      );

                    setBrushOpacity(
                      value
                    );

                    canvasRef.current
                      ?.setBrushOpacity(
                        value
                      );

                  }}
                />


                <label className="color-control">

                  <span>
                    Color
                  </span>

                  <input
                    type="color"
                    value={
                      brushColor
                    }
                    onChange={(event) => {

                      setBrushColor(
                        event.target.value
                      );

                      canvasRef.current
                        ?.setBrushColor(
                          event.target.value
                        );

                    }}
                  />

                </label>

              </div>

            </section>

          )}

        </aside>

      </main>


      {/* STATUS BAR */}

      <footer className="statusbar">

        <span>
          Emerald Studio
        </span>

        <span>
          {layers.length} layer
          {layers.length !== 1
            ? "s"
            : ""}
        </span>

        <span>
          {Math.round(
            zoom * 100
          )}%
        </span>

        <span className="status-right">
          <span className="status-dot"/>
          Ready
        </span>

      </footer>

    </div>
  );
}


/*
 * Toolbar button.
 */
function ToolButton({
  icon,
  label,
  active,
  onClick
}) {

  return (

    <button
      className={
        "tool-button " +
        (active ? "active" : "")
      }
      onClick={onClick}
      title={label}
    >
      {React.cloneElement(
        icon,
        {
          size: 19,
          strokeWidth: 1.8
        }
      )}
    </button>

  );
}


export default App;