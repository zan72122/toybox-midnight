#include <sys/socket.h>
#include <dlfcn.h>
#include <errno.h>
static int local[2]={-1,-1};
int socketpair(int domain,int type,int proto,int fds[2]){
 int (*call)(int,int,int,int*)=dlsym(RTLD_NEXT,"socketpair");
 int r=call(domain,type,proto,fds);
 if(!r && domain==AF_UNIX){local[0]=fds[0];local[1]=fds[1];}
 return r;
}
int shutdown(int fd,int how){
 int (*call)(int,int)=dlsym(RTLD_NEXT,"shutdown");
 int r=call(fd,how);
 if(r<0 && errno==EPERM && how!=SHUT_RDWR && (local[0]==fd || local[1]==fd))return 0;
 return r;
}
