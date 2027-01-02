import bpy
import os

def main():
    # Clear the scene
    bpy.ops.wm.read_factory_settings(use_empty=True)

    # === F1 Car Body (low-poly) ===
    # Main chassis - a simple cuboid
    bpy.ops.mesh.primitive_cube_add(size=2, align='WORLD', location=(0, 0, 1))
    chassis = bpy.context.active_object
    chassis.name = "Car_Chassis"
    # Scale to F1 car proportions
    chassis.scale = (3, 1.5, 0.5)

    # Front wing (simple wing shape)
    bpy.ops.mesh.primitive_cube_add(size=1, align='WORLD', location=(1.2, 0, 1.2))
    front_wing = bpy.context.active_object
    front_wing.name = "Front_Wing"
    front_wing.scale = (0.5, 1.2, 0.1)

    # Rear wing (simple wing shape)
    bpy.ops.mesh.primitive_cube_add(size=1, align='WORLD', location=(-1.2, 0, 1.2))
    rear_wing = bpy.context.active_object
    rear_wing.name = "Rear_Wing"
    rear_wing.scale = (0.5, 1.2, 0.1)

    # Cockpit
    bpy.ops.mesh.primitive_cube_add(size=1, align='WORLD', location=(0, 0, 1.5))
    cockpit = bpy.context.active_object
    cockpit.name = "Cockpit"
    cockpit.scale = (2.5, 1, 0.8)

    # Driver helmet
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.5, align='WORLD', location=(0, 0, 2.2))
    helmet = bpy.context.active_object
    helmet.name = "Driver_Helmet"
    # Scale down a bit to look like a helmet
    helmet.scale = (0.9, 0.9, 1.0)

    # === Wheels (4 separate wheels, exactly on z=0) ===
    wheel_positions = [
        ("Wheel_FL", (1.3, 0.8, 0)),   # Front-Left
        ("Wheel_FR", (1.3, -0.8, 0)),  # Front-Right
        ("Wheel_RL", (-1.3, 0.8, 0)),  # Rear-Left
        ("Wheel_RR", (-1.3, -0.8, 0)), # Rear-Right
    ]

    for name, pos in wheel_positions:
        bpy.ops.mesh.primitive_cylinder_add(radius=0.4, depth=0.5, align='WORLD', location=pos)
        wheel = bpy.context.active_object
        wheel.name = name
        # Rotate wheel so it looks like it's spinning/ready
        wheel.rotation_euler = (0, 0, 1.5708)  # 90 degrees

    # === SUN Light ===
    sun = bpy.data.lights.new(name="Sun", type='SUN')
    sun_object = bpy.data.objects.new(name="Sun_Object", object_data=sun)
    bpy.context.collection.objects.link(sun_object)
    sun.energy = 5.0
    sun_object.location = (5, 5, 10)

    # === Camera ===
    # Position camera closer to the car to fill 60-70% of the frame
    # Car is centered at origin, so we place camera on negative Z-axis looking at origin
    camera_data = bpy.data.cameras.new(name="Camera_Data")
    camera_object = bpy.data.objects.new(name="Camera_Object", object_data=camera_data)
    bpy.context.collection.objects.link(camera_object)
    camera_object.location = (0, -3.5, 2.2)  # Closer position to fill 60-70% of frame
    camera_object.rotation_euler = (1.1, 0, 0)
    camera_object.data.lens = 35  # realistic lens
    bpy.context.scene.camera = camera_object

    # === Render Settings ===
    scene = bpy.context.scene
    scene.render.engine = 'BLENDER_EEVEE'
    scene.render.resolution_x = 800
    scene.render.resolution_y = 600
    scene.render.filepath = os.path.join(os.path.dirname(__file__), "preview.png")
    # Render preview.png
    bpy.ops.render.render(write_still=True)

    # === Export GLB ===
    glb_path = os.path.join(os.path.dirname(__file__), "modell.glb")
    # Export with lights and cameras excluded as per task rules
    bpy.ops.export_scene.gltf(
        filepath=glb_path,
        export_format='GLB',
        export_lights=False,
        export_cameras=False
    )

    print(f"Rendered preview.png and exported {glb_path}")

if __name__ == "__main__":
    main()