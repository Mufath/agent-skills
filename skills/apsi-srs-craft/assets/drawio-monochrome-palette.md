# Draw.io Monochrome Style Snippets (OMG UML 2.5 / BPMN 2.0)

Copy these exact style strings into Draw.io XML (`mxCell style="..."`) to keep every diagram clean, cohesive, and print-safe (zero rainbow boxes, zero drop shadows).

## Global Canvas Defaults
```xml
<mxGraphModel grid="1" gridSize="10" page="1" pageScale="1" math="0" shadow="0">
```

## Shared Styles

| Element | Draw.io `style` String |
| :--- | :--- |
| **Title Text** | `text;html=1;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;whiteSpace=wrap;fontFamily=Arial;fontSize=13;fontStyle=1;fontColor=#0F172A;` |
| **Pool / System Boundary** | `swimlane;childLayout=stackLayout;resizeParent=1;resizeParentMax=0;horizontal=1;startSize=28;horizontalStack=0;html=1;fillColor=#FFFFFF;strokeColor=#1E293B;strokeWidth=1.5;fontFamily=Arial;fontSize=11;fontStyle=1;fontColor=#0F172A;` |
| **Swimlane (Odd / White)** | `swimlane;html=1;startSize=40;horizontal=0;fillColor=#FFFFFF;strokeColor=#475569;strokeWidth=1;fontFamily=Arial;fontSize=10.5;fontStyle=1;fontColor=#0F172A;` |
| **Swimlane (Even / Subtle Tint)** | `swimlane;html=1;startSize=40;horizontal=0;fillColor=#F8FAFC;strokeColor=#475569;strokeWidth=1;fontFamily=Arial;fontSize=10.5;fontStyle=1;fontColor=#0F172A;` |
| **Standard Task / Box (`[AS-BUILT]`)** | `rounded=1;arcSize=10;whiteSpace=wrap;html=1;fillColor=#FFFFFF;strokeColor=#1E293B;strokeWidth=1.3;fontFamily=Arial;fontSize=10;fontColor=#0F172A;` |
| **Planned Patch Node (`[PLANNED PATCH]`)** | `rounded=1;arcSize=10;whiteSpace=wrap;html=1;dashed=1;dashPattern=5 4;fillColor=#F8FAFC;strokeColor=#1E3A5F;strokeWidth=1.5;fontFamily=Arial;fontSize=10;fontColor=#0F172A;` |
| **BPMN Start Event** | `ellipse;whiteSpace=wrap;html=1;aspect=fixed;fillColor=#FFFFFF;strokeColor=#0F172A;strokeWidth=1.5;fontFamily=Arial;fontSize=9.5;fontColor=#0F172A;verticalLabelPosition=bottom;verticalAlign=top;spacingTop=4;` |
| **BPMN End Event** | `ellipse;whiteSpace=wrap;html=1;aspect=fixed;fillColor=#FFFFFF;strokeColor=#0F172A;strokeWidth=3.5;fontFamily=Arial;fontSize=9.5;fontStyle=1;fontColor=#0F172A;verticalLabelPosition=bottom;verticalAlign=top;spacingTop=4;` |
| **BPMN Gateway (`X` / `+`)** | `rhombus;whiteSpace=wrap;html=1;fillColor=#FFFFFF;strokeColor=#1E293B;strokeWidth=1.5;fontFamily=Arial;fontSize=14;fontStyle=1;fontColor=#0F172A;` |
| **UML Lifeline Header** | `rounded=0;whiteSpace=wrap;html=1;fillColor=#FFFFFF;strokeColor=#1E293B;strokeWidth=1.4;fontFamily=Arial;fontSize=10.5;fontStyle=1;fontColor=#0F172A;` |
| **UML Lifeline Dashed Line** | `endArrow=none;dashed=1;dashPattern=6 4;html=1;strokeColor=#64748B;strokeWidth=1;` |
| **UML Activation Bar** | `rounded=0;whiteSpace=wrap;html=1;fillColor=#E2E8F0;strokeColor=#1E293B;strokeWidth=1;` |
| **UML Combined Fragment (`alt`/`opt`/`loop`)** | `shape=umlFrame;whiteSpace=wrap;html=1;width=46;height=22;boundedLbl=1;verticalAlign=middle;align=left;spacingLeft=6;fillColor=none;strokeColor=#1E293B;strokeWidth=1.2;fontFamily=Arial;fontSize=10;fontStyle=1;fontColor=#0F172A;` |
| **UML Stick Actor** | `shape=umlActor;verticalLabelPosition=bottom;verticalAlign=top;html=1;outlineConnect=0;fillColor=#FFFFFF;strokeColor=#1E293B;strokeWidth=1.3;fontFamily=Arial;fontSize=10;fontColor=#0F172A;` |
| **Use Case Ellipse** | `ellipse;whiteSpace=wrap;html=1;fillColor=#FFFFFF;strokeColor=#1E293B;strokeWidth=1.2;fontFamily=Arial;fontSize=10;fontColor=#0F172A;` |
| **Sync / Sequence Arrow** | `edgeStyle=orthogonalEdgeStyle;rounded=0;orthogonalLoop=1;jettySize=auto;html=1;endArrow=block;endFill=1;strokeColor=#1E293B;strokeWidth=1.2;fontFamily=Arial;fontSize=9.5;fontColor=#0F172A;labelBackgroundColor=#FFFFFF;` |
| **Return / Message / Dashed Arrow** | `edgeStyle=orthogonalEdgeStyle;rounded=0;orthogonalLoop=1;jettySize=auto;html=1;dashed=1;dashPattern=5 4;endArrow=open;endFill=0;strokeColor=#475569;strokeWidth=1.2;fontFamily=Arial;fontSize=9.5;fontColor=#334155;labelBackgroundColor=#FFFFFF;` |
| **ER Entity Header** | `swimlane;fontStyle=1;childLayout=stackLayout;horizontal=1;startSize=24;horizontalStack=0;resizeParent=1;resizeParentMax=0;resizeLast=0;collapsible=0;marginBottom=0;fillColor=#F1F5F9;strokeColor=#1E293B;strokeWidth=1.2;fontFamily=Arial;fontSize=10;fontColor=#0F172A;` |

## Optional Single-Accent Note
If your faculty or client explicitly permits one subtle accent color, limit it to `#1E3A5F` (slate-navy) for border emphasis on `[PLANNED PATCH]` nodes or key system boundaries only. Keep **>= 90%** of every diagram pure white, neutral tint, and black/slate ink.
