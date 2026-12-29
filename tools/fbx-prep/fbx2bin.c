// fbx -> raw soup: u32 ntri, then per corner pos3 nrm3 uv2 ; texture written apart
#include "ufbx.h"
#include <stdio.h>
#include <stdlib.h>
int main(int c,char**v){ufbx_load_opts o={0};o.target_axes=ufbx_axes_right_handed_y_up;o.target_unit_meters=1;ufbx_error e;ufbx_scene*s=ufbx_load_file(v[1],&o,&e);if(!s){printf("%s\n",e.description.data);return 1;}
 FILE*g=fopen(v[2],"wb");uint32_t tot=0;fwrite(&tot,4,1,g);double lo[3]={1e9,1e9,1e9},hi[3]={-1e9,-1e9,-1e9};
 for(size_t n=0;n<s->nodes.count;n++){ufbx_node*d=s->nodes.data[n];ufbx_mesh*m=d->mesh;if(!m)continue;printf("mesh %s v%zu f%zu parts%zu\n",d->name.data,m->num_vertices,m->num_faces,m->material_parts.count);ufbx_matrix M=d->geometry_to_world,N=ufbx_matrix_for_normals(&M);uint32_t*ix=malloc(m->max_face_triangles*12+12);
  for(size_t f=0;f<m->num_faces;f++){uint32_t k=ufbx_triangulate_face(ix,m->max_face_triangles*3,m,m->faces.data[f]);tot+=k;for(uint32_t i=0;i<k*3;i++){ufbx_vec3 p=ufbx_transform_position(&M,ufbx_get_vertex_vec3(&m->vertex_position,ix[i])),q=ufbx_transform_direction(&N,ufbx_get_vertex_vec3(&m->vertex_normal,ix[i]));ufbx_vec2 u=m->vertex_uv.exists?ufbx_get_vertex_vec2(&m->vertex_uv,ix[i]):(ufbx_vec2){0};float b[8]={p.x,p.y,p.z,q.x,q.y,q.z,u.x,u.y};fwrite(b,4,8,g);for(int a=0;a<3;a++){if(p.v[a]<lo[a])lo[a]=p.v[a];if(p.v[a]>hi[a])hi[a]=p.v[a];}}}}
 fseek(g,0,0);fwrite(&tot,4,1,g);fclose(g);printf("tri %u lo %f %f %f hi %f %f %f\n",tot,lo[0],lo[1],lo[2],hi[0],hi[1],hi[2]);
 for(size_t i=0;i<s->textures.count;i++){ufbx_texture*t=s->textures.data[i];printf("tex %s %zu\n",t->relative_filename.data,t->content.size);if(t->content.size&&i==0){FILE*q=fopen(v[3],"wb");fwrite(t->content.data,1,t->content.size,q);fclose(q);}}return 0;}
