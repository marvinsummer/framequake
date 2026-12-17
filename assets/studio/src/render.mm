// Binary instance stream -> Metal -> raw BGRA. Each sample is rendered independently.
#import <Foundation/Foundation.h>
#import <Metal/Metal.h>
#include <vector>
#include <cstdio>
static void check(id o,NSError*e){if(!o){NSLog(@"%@", e);exit(2);}}
static void readN(void*p,size_t n){if(fread(p,1,n,stdin)!=n){fprintf(stderr,"Incomplete scene packet\n");exit(3);}}
int main(int argc,const char**argv){@autoreleasepool{
 id<MTLDevice> dev=MTLCreateSystemDefaultDevice(); check(dev,nil);
 id<MTLCommandQueue> q=[dev newCommandQueue];NSError*err=nil;
 NSString*source=[NSString stringWithContentsOfFile:@"src/pods.metal" encoding:NSUTF8StringEncoding error:&err];
 id<MTLLibrary> lib=[dev newLibraryWithSource:source options:nil error:&err];check(lib,err);
 auto desc=[MTLRenderPipelineDescriptor new];desc.vertexFunction=[lib newFunctionWithName:@"vertexMain"];desc.fragmentFunction=[lib newFunctionWithName:@"shade"];
 auto c=desc.colorAttachments[0]; c.pixelFormat=MTLPixelFormatBGRA8Unorm;c.blendingEnabled=YES;
 c.sourceRGBBlendFactor=MTLBlendFactorSourceAlpha;c.destinationRGBBlendFactor=MTLBlendFactorOneMinusSourceAlpha;
 c.sourceAlphaBlendFactor=MTLBlendFactorOne;c.destinationAlphaBlendFactor=MTLBlendFactorOneMinusSourceAlpha;
 auto pipe=[dev newRenderPipelineStateWithDescriptor:desc error:&err];check(pipe,err);
 auto comp=[dev newComputePipelineStateWithFunction:[lib newFunctionWithName:@"finishFrame"] error:&err];check(comp,err);
 auto tex=[&](int w,int h,MTLPixelFormat fmt,bool mips,MTLTextureUsage u){
  auto t=[MTLTextureDescriptor texture2DDescriptorWithPixelFormat:fmt width:w height:h mipmapped:mips];t.usage=u;
  return [dev newTextureWithDescriptor:t];
 };
 NSData* atlas=[NSData dataWithContentsOfFile:@"work/atlas.rgba"];int a=8192,ah=int(atlas.length/4/a);
 auto art=tex(a,ah,MTLPixelFormatRGBA8Unorm,true,MTLTextureUsageShaderRead);
 [art replaceRegion:MTLRegionMake2D(0,0,a,ah) mipmapLevel:0 withBytes:atlas.bytes bytesPerRow:a*4];
 auto cmd=[q commandBuffer];auto bl=[cmd blitCommandEncoder];[bl generateMipmapsForTexture:art];[bl endEncoding];[cmd commit];
 int h[4];readN(h,16);int W=h[0],H=h[1],N=h[2],S=h[3];
 auto input=tex(W,H,c.pixelFormat,true,MTLTextureUsageRenderTarget|MTLTextureUsageShaderRead);
 auto out=tex(W,H,c.pixelFormat,false,MTLTextureUsageShaderWrite);
 auto accum=tex(W,H,MTLPixelFormatRGBA16Float,false,MTLTextureUsageShaderRead|MTLTextureUsageShaderWrite);
 std::vector<unsigned char> pixels(W*H*4);
 for(int frame=0;frame<N;frame++){@autoreleasepool{
  auto cb=[q commandBuffer];
  for(int s=0;s<S;s++){
   int n;readN(&n,4);auto buf=[dev newBufferWithLength:n*144 options:MTLResourceStorageModeShared];readN(buf.contents,n*144);
   auto rp=[MTLRenderPassDescriptor renderPassDescriptor];auto color=rp.colorAttachments[0];color.texture=input;
   color.loadAction=MTLLoadActionClear;color.storeAction=MTLStoreActionStore;color.clearColor=MTLClearColorMake(0,0,0,1);
   auto enc=[cb renderCommandEncoderWithDescriptor:rp];[enc setRenderPipelineState:pipe];[enc setVertexBuffer:buf offset:0 atIndex:0];
   [enc setFragmentBuffer:buf offset:0 atIndex:0];[enc setFragmentTexture:art atIndex:0];
   [enc drawPrimitives:MTLPrimitiveTypeTriangleStrip vertexStart:0 vertexCount:4 instanceCount:n];[enc endEncoding];
   auto m=[cb blitCommandEncoder];[m generateMipmapsForTexture:input];[m endEncoding];
   auto ce=[cb computeCommandEncoder];[ce setComputePipelineState:comp];[ce setTexture:input atIndex:0];[ce setTexture:accum atIndex:1];[ce setTexture:out atIndex:2];
   int vals[]={s,S,frame,0};[ce setBytes:vals length:16 atIndex:0];
   [ce dispatchThreads:MTLSizeMake(W,H,1) threadsPerThreadgroup:MTLSizeMake(16,16,1)];[ce endEncoding];
  }
  [cb commit];[cb waitUntilCompleted];if(cb.error)check(nil,cb.error);
  [out getBytes:pixels.data() bytesPerRow:W*4 fromRegion:MTLRegionMake2D(0,0,W,H) mipmapLevel:0];
  fwrite(pixels.data(),1,pixels.size(),stdout);
  if(frame%60==0)fprintf(stderr,"Metal %d/%d\n",frame,N);
 }}
}}
