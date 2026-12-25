CCNP Multi-Area OSPF Lab

![Lab Figure 1](images/ccnp-multi-area-ospf/image1.png)

![Lab Figure 2](images/ccnp-multi-area-ospf/image2.jpeg)

By Caleb Lee

Purpose:

This lab is designed for students to learn about multi-Area OSPF and how inter-VLAN routing. It is used as the first lab of the year to make students recall the commands and learnings they had last year in the CCNA class. In Addition to recalling and learning multi-Area OSPF, this lab also enables students to test real-world configurations and troubleshooting, such as setup the OSPFs in different ways, and deciding if A layer 3 switch should be added or not.

Background Information:

OSPF:

Open Shortest Path First is a protocol used for routers to communicate with each other about all the routes they learned, and the cost for them to get there. When many OSPF routers are part of the same network, information about the routes of the network would be shared to all the routers on the network, this is called as an Area. As for Single Area OSPF, we only use Area 0. OSPF routers pass on information to each adjacent OSPF enable routers; these adjacent routers are called neighbors.  This process of automatically sharing routes and finding the shortest path eliminates the need to manually change routes whenever the network has a change, and provides redundancy when routers have problems. The process of getting the shortest path is through calculating a value named as the cost with adjacent routers. Ultimately, this protocol recalculates the routes when changes are made, reduces the time for manual configuration.

OSPFv2 and OSPFv3:

The Open Shortest Path First protocol (OSPF) has 2 versions, OSPFv2 and OSPFv3, they are mainly differentiated by OSPFv2 supporting ipv4 and OSPFv3 supporting ipv6. Some other differences include how neighbor adjacencies are formed( v2 through ipv4 address, v3 through link local addresses), the process of authentication (v2 uses plain text or MD5 authentication, v3 uses ipv6 IPSec authentication), and the multicast address range they use(v2 uses 224.0.0.5 and 224.0.0.6, v3 uses FF02::5 and FF02::6).

Multi-Area OSPF:

Multi-Area OSPF is the OSPF protocol with multiple Areas. It is used to divide large networks into smaller sub-networks called Area to reduce resource usage and speed up network recovery. For example, the calculation and computing power to store topological databases involved for recovery of 100 routers in an area would be way significant than 10 routers in 10 areas, this is when the Mult-Area OSPF comes in. Area 0 is the backbone Area, where all the other areas would need to be directly connected to it to exchange routing information. In addition, each OSPF area maintains its own Link-State Database (LSDB) (a structure stored in a router that contains the network topology) which allows routers to route without knowing the complete topology of the multi-area OSPF network.

VLANs:

A VLAN (Virtual Local Area Network) is a logical way to divide physical networks into multiple logical networks. This allows devices to be grouped separately even when they’re on the same physical device (ex: switch).  Another key use of VLANs is to improve security and performance, due to the fact devices on different VLANs are separated and can’t communicate directly with each other. For example, VLANs could be used to separate sensitive (financial records or employee data) traffic from customer traffic. It also reduces unnecessary network traffic because devices on one VLAN don’t receive traffic from another VLAN automatically. However, there’s a way for VLANs to communicate with each other, which is through inter-VLAN Routing.

Inter-VLAN Routing:

Inter-VLAN routing is the ability to route and pass traffic between VLANs that normally block traffic on default. A layer 3 device such as a router or layer 3 switch will be needed in the process of establishing communication between VLANs, so that traffic could be forward between different subnets. In this lab, the method VLAN trunking is used, where multiple VLANs are sharing a single link toward the router. This prevents the need to run separate cables between switches for every VLAN.

Lab Summary:

On this lab, we successfully configured 6 routers plus a multi-layer switch into 3 OSPF areas. At first, we decided to group the 7 devices into a 2-3-2 format, where the group with 3 devices is the backbone area (Area0). Then we came up with an ipv4 and v6 scheme where we start with the 192.168.1.0/24 address and increase it by one for each router-to-router connection. After that, we started to config all the router Ipv4 and ipv6 addresses, then we applied OSPF configuration on them. After that, we made Layer3 switch into router mode, which was the end of the lab. It was when we were testing the pings throughout the entire network, where I came up with an idea, to try adding the pc connected to the switch into the network through inter-VLAN routing, and it was successful, but the inter-VLAN routing turns out wasn’t in OSPF areas, me and my lab partner decided to change it back. Overall, we learned from this lab about how to create a multi-Area OSPF, and how it works with inter-VLAN routing.

This section provides an overview and explanations of some of the main/important commands used in this lab.

R1(config)#interface GigabitEthernet0/0/1

R1(config-if)#no shutdown

R1(config-if)#ip address 192.168.1.1 255.255.255.0

R1(config-if)#ipv6 address 2001::1/64

This sequence of commands gets into a router interface, brings it up, and sets and IPv4 and an IPv6 address.

R1(config)#router OSPF 1

This command creates an OSPFv2 process with the defined process ID, this is one of the first steps to have OSPFv2 configured.

R1(config-router)#router-id 1.1.1.1

This command sets a router ID for the router and is how it gets identified on the OSPFv2 network.

R1(config)#router OSPFv3 1

This command creates an OSPFv3 process with the defined process ID, this is one of the first steps to have OSPFv3 configured.

R1(config-router)#router-id 1.1.1.1

This command sets a router ID for the router and is how it gets identified on the OSPFv3 network.

R1(config-router)#network 192.168.1.0 0.0.0.255 area 1

This command is issued after creating/going into the OSPF (usually OSPFv2) process (characterized by the (config-router) command line configuration mode) to tell OSPF which interfaces should participate in OSPF dynamic route discovery and which OSPF area that interface belongs in by defining the IP addresses and their range by using a wildcard mask. In this example it tells the router to have OSPF on any interface with IP addresses ranging from 192.168.1.1-254 in area 1.

R1(config)#ipv6 unicast-routing

This command enables the router to be able to route IPv6 packets and traffic. Very important command, do not skip.

R1(config)#interface GigabitEthernet0/0/1

R1(config-if)#ipv6 enable

R1(config-if)#ipv6 ospfv3 1 area 1

This command goes into G0/0/1 and sets ipv6 enabled on the interface and sets up OSPFv3 for IPv6 on the interface with the area ID 1.

MLS-R7(config)#interface GigabitEthernet1/0/1

MLS-R7(config)#no switchport

Very important, this allows a Layer 3 Switch to function as a router by port, enabling you to set an IP address and turn on OSPFv2 globally and OSPFv3 by interface.

Network Diagram With IP’s:

![Lab Figure 3](images/ccnp-multi-area-ospf/image3.png)

Configurations We Used:

R1:

Building configuration...

Current configuration : 4018 bytes

Last configuration change at 15:10:42 UTC Mon Sep 21 2026

version 16.9

service timestamps debug datetime msec

service timestamps log datetime msec

platform qfp utilization monitor load 80

platform punt-keepalive disable-kernel-core

hostname R1

boot-start-marker

boot-end-marker

vrf definition Mgmt-intf

address-family ipv4

exit-address-family

address-family ipv6

exit-address-family

no aaa new-model

login on-success log

subscriber templating

vtp domain cisco

vtp mode transparent

ipv6 unicast-routing

multilink bundle-name authenticated

crypto pki trustpoint TP-self-signed-414644419

enrollment selfsigned

subject-name cn=IOS-Self-Signed-Certificate-414644419

revocation-check none

rsakeypair TP-self-signed-414644419

crypto pki certificate chain TP-self-signed-414644419

certificate self-signed 01

3082032E 30820216 A0030201 02020101 300D0609 2A864886 F70D0101 05050030

30312E30 2C060355 04031325 494F532D 53656C66 2D536967 6E65642D 43657274

69666963 6174652D 34313436 34343431 39301E17 0D323630 39303431 34353434

365A170D 33303031 30313030 30303030 5A303031 2E302C06 03550403 1325494F

532D5365 6C662D53 69676E65 642D4365 72746966 69636174 652D3431 34363434

34313930 82012230 0D06092A 864886F7 0D010101 05000382 010F0030 82010A02

82010100 C513DD4D 4BDC5E24 2F4692B9 F9D8B788 EAFAEA56 B0060451 42B9BDD5

51069564 27D81D0B E8455889 E4C90C4B F00FD8CA 5A1E95A1 3D78010E 1143613A

65803F27 AC29F39E F2364CCD 670E1185 1F3AFB74 612A960C DCA4EE85 D781CDFF

F25D8353 F3239FEA 91988A8C F323CBC3 52E0B62D F3351817 2015ECA8 DEC5B858

8A1A4C9B E35043C2 686CC10C 08802062 25153E1E 1932448D 73B7DD6E D67B8BB5

57CA40C5 6D7CC1B8 8F808C8C 9B3F39EC A79D607D 059796DA FEBBDDB2 334A17CE

D41A5C1E 086DBAA1 D88CCA4F EA001295 0F5C9AD4 80C82BC4 9E0148B3 1EFC5438

17BD90AE 57A63189 471E6E5C C3C49252 3C377397 4A00296E 5C4267ED 8A86237C

B763884F 02030100 01A35330 51300F06 03551D13 0101FF04 05300301 01FF301F

0603551D 23041830 168014B2 C11C5857 BF328998 1AFDF8B5 E9950AB4 AFC42D30

1D060355 1D0E0416 0414B2C1 1C5857BF 3289981A FDF8B5E9 950AB4AF C42D300D

06092A86 4886F70D 01010505 00038201 0100B6E8 3DB766BF 016FC1CB E7380A3B

8E425170 7FF752BC 0DF4FB8E 700119AB 72FCD0CC 1E379C83 F4A727E0 0B677B34

210B2962 77953A70 6548A904 DCD46B98 72142A70 80B267C0 D9F4724D 3C124FAD

BDD4774B 2085B2E0 D5C6F00D 5C091B35 8303649A 5952275E 790B8596 4B8B90A9

92B5EE72 15B5C14C E8ECAEB4 F394E886 E5FCFF01 6ABBE8FB 115835DD B209B1A9

D82C6601 2C9E3640 39BA0C1B DBC7018A EA115847 2B4467DC 77450CE5 D1303B8F

6E20CA65 FCD7A369 2B885DEC B77A70E5 ADBA6591 82C5A959 DFECA64F 3116CB06

18BF7BF9 22A4EA21 31D57777 5830BF8D A84E7E37 9131A8AE 31BFBC6B E7A0FF2D

9FE90635 5332F009 1A55A56D F7933F3D B3CA

quit

license udi pid ISR4321/K9 sn FDO21080CTW

no license smart enable

diagnostic bootup level minimal

spanning-tree extend system-id

redundancy

mode none

interface GigabitEthernet0/0/0

ip address 192.168.0.1 255.255.255.0

speed 1000

no negotiation auto

ipv6 address 2001:9999::1/64

interface GigabitEthernet0/0/1

ip address 192.168.1.1 255.255.255.0

speed 1000

no negotiation auto

ipv6 address 2001::1/64

ipv6 enable

ospfv3 1 ipv6 area 1

interface Serial0/1/0

no ip address

shutdown

interface Serial0/1/1

no ip address

shutdown

interface Service-Engine0/2/0

no ip address

interface GigabitEthernet0

vrf forwarding Mgmt-intf

no ip address

shutdown

negotiation auto

router ospfv3 1

router-id 1.1.1.1

address-family ipv6 unicast

exit-address-family

router ospf 1

router-id 1.1.1.1

passive-interface GigabitEthernet0/0/0

network 192.168.0.0 0.0.0.255 area 1

network 192.168.1.0 0.0.0.255 area 1

ip forward-protocol nd

ip http server

ip http authentication local

ip http secure-server

ip tftp source-interface GigabitEthernet0

control-plane

line con 0

transport input none

stopbits 1

line aux 0

stopbits 1

line vty 0 4

login

end

R1 IP Route:

192.168.0.0/24 is variably subnetted, 2 subnets, 2 masks

C        192.168.0.0/24 is directly connected, GigabitEthernet0/0/0

L        192.168.0.1/32 is directly connected, GigabitEthernet0/0/0

192.168.1.0/24 is variably subnetted, 2 subnets, 2 masks

C        192.168.1.0/24 is directly connected, GigabitEthernet0/0/1

L        192.168.1.1/32 is directly connected, GigabitEthernet0/0/1

O IA  192.168.2.0/24 [110/2] via 192.168.1.2, 01:03:21, GigabitEthernet0/0/1

O IA  192.168.3.0/24 [110/3] via 192.168.1.2, 01:01:49, GigabitEthernet0/0/1

O IA  192.168.4.0/24 [110/4] via 192.168.1.2, 01:00:44, GigabitEthernet0/0/1

O IA  192.168.5.0/24 [110/5] via 192.168.1.2, 00:56:58, GigabitEthernet0/0/1

O IA  192.168.6.0/24 [110/6] via 192.168.1.2, 00:12:43, GigabitEthernet0/0/1

O IA  192.168.7.0/24 [110/7] via 192.168.1.2, 00:11:55, GigabitEthernet0/0/1

R1 IPV6 Route:

C   2001::/64 [0/0]

via GigabitEthernet0/0/1, directly connected

L   2001::1/128 [0/0]

via GigabitEthernet0/0/1, receive

OI  2001:3::/64 [110/3]

via FE80::227:90FF:FED4:F31, GigabitEthernet0/0/1

OI  2001:4::/64 [110/4]

via FE80::227:90FF:FED4:F31, GigabitEthernet0/0/1

OI  2001:111::/64 [110/5]

via FE80::227:90FF:FED4:F31, GigabitEthernet0/0/1

OI  2001:DB8::/64 [110/2]

via FE80::227:90FF:FED4:F31, GigabitEthernet0/0/1

OI  2001:DB8:ACAD::/64 [110/7]

via FE80::227:90FF:FED4:F31, GigabitEthernet0/0/1

C   2001:9999::/64 [0/0]

via GigabitEthernet0/0/0, directly connected

L   2001:9999::1/128 [0/0]

via GigabitEthernet0/0/0, receive

OI  2001:ACAD:3::/64 [110/6]

via FE80::227:90FF:FED4:F31, GigabitEthernet0/0/1

L   FF00::/8 [0/0]

via Null0, receive

R2:

Building configuration...

Current configuration : 1773 bytes

Last configuration change at 16:38:55 UTC Wed Sep 16 2026

version 15.5

service timestamps debug datetime msec

service timestamps log datetime msec

no platform punt-keepalive disable-kernel-core

hostname R2

boot-start-marker

boot-end-marker

vrf definition Mgmt-intf

address-family ipv4

exit-address-family

address-family ipv6

exit-address-family

no aaa new-model

ipv6 unicast-routing

subscriber templating

vtp domain cisco

vtp mode transparent

multilink bundle-name authenticated

license udi pid ISR4321/K9 sn FDO214328EH

spanning-tree extend system-id

redundancy

mode none

vlan internal allocation policy ascending

vlan 10,20

interface GigabitEthernet0/0/0

ip address 192.168.2.1 255.255.255.0

speed 1000

no negotiation auto

ipv6 address 2001:DB8::1/64

ipv6 enable

ospfv3 1 ipv6 area 0

interface GigabitEthernet0/0/1

ip address 192.168.1.2 255.255.255.0

speed 1000

no negotiation auto

ipv6 address 2001::2/64

ipv6 enable

ospfv3 1 ipv6 area 1

interface Serial0/1/0

no ip address

shutdown

interface Serial0/1/1

no ip address

shutdown

interface Service-Engine0/2/0

no ip address

shutdown

interface GigabitEthernet0

vrf forwarding Mgmt-intf

no ip address

shutdown

negotiation auto

interface Vlan1

no ip address

shutdown

router ospfv3 1

router-id 2.2.2.2

address-family ipv6 unicast

exit-address-family

router ospf 1

router-id 2.2.2.2

network 192.168.1.0 0.0.0.255 area 1

network 192.168.2.0 0.0.0.255 area 0

ip forward-protocol nd

no ip http server

no ip http secure-server

ip tftp source-interface GigabitEthernet0

control-plane

line con 0

stopbits 1

line aux 0

stopbits 1

line vty 0 4

login

end

R2 IP Route:

O     192.168.0.0/24 [110/2] via 192.168.1.1, 01:04:41, GigabitEthernet0/0/1

192.168.1.0/24 is variably subnetted, 2 subnets, 2 masks

C        192.168.1.0/24 is directly connected, GigabitEthernet0/0/1

L        192.168.1.2/32 is directly connected, GigabitEthernet0/0/1

192.168.2.0/24 is variably subnetted, 2 subnets, 2 masks

C        192.168.2.0/24 is directly connected, GigabitEthernet0/0/0

L        192.168.2.1/32 is directly connected, GigabitEthernet0/0/0

O     192.168.3.0/24 [110/2] via 192.168.2.2, 01:02:14, GigabitEthernet0/0/0

O     192.168.4.0/24 [110/3] via 192.168.2.2, 01:01:04, GigabitEthernet0/0/0

O IA  192.168.5.0/24 [110/4] via 192.168.2.2, 00:58:08, GigabitEthernet0/0/0

O IA  192.168.6.0/24 [110/5] via 192.168.2.2, 00:13:53, GigabitEthernet0/0/0

O IA  192.168.7.0/24 [110/6] via 192.168.2.2, 00:13:05, GigabitEthernet0/0/0

R2 IPV6 Route:

C   2001::/64 [0/0]

via GigabitEthernet0/0/1, directly connected

L   2001::2/128 [0/0]

via GigabitEthernet0/0/1, receive

O   2001:3::/64 [110/2]

via FE80::B6A8:B9FF:FE47:9470, GigabitEthernet0/0/0

O   2001:4::/64 [110/3]

via FE80::B6A8:B9FF:FE47:9470, GigabitEthernet0/0/0

OI  2001:111::/64 [110/4]

via FE80::B6A8:B9FF:FE47:9470, GigabitEthernet0/0/0

C   2001:DB8::/64 [0/0]

via GigabitEthernet0/0/0, directly connected

L   2001:DB8::1/128 [0/0]

via GigabitEthernet0/0/0, receive

OI  2001:DB8:ACAD::/64 [110/6]

via FE80::B6A8:B9FF:FE47:9470, GigabitEthernet0/0/0

O   2001:9999::/64 [110/2]

via FE80::2C1:B1FF:FE68:AB91, GigabitEthernet0/0/1

OI  2001:ACAD:3::/64 [110/5]

via FE80::B6A8:B9FF:FE47:9470, GigabitEthernet0/0/0

L   FF00::/8 [0/0]

via Null0, receive

R3:

Building configuration...

Current configuration : 1883 bytes

Last configuration change at 16:40:38 UTC Wed Sep 16 2026

version 15.5

service timestamps debug datetime msec

service timestamps log datetime msec

no platform punt-keepalive disable-kernel-core

hostname R3

boot-start-marker

boot-end-marker

vrf definition Mgmt-intf

address-family ipv4

exit-address-family

address-family ipv6

exit-address-family

no logging console

no aaa new-model

no ip domain lookup

ipv6 unicast-routing

subscriber templating

vtp domain cisco

vtp mode transparent

multilink bundle-name authenticated

license udi pid ISR4321/K9 sn FDO214414TX

spanning-tree extend system-id

redundancy

mode none

vlan internal allocation policy ascending

vlan 10,20

interface GigabitEthernet0/0/0

ip address 192.168.2.2 255.255.255.0

speed 1000

no negotiation auto

ipv6 address 2001:DB8::2/64

ospfv3 1 ipv6 area 0

interface GigabitEthernet0/0/1

ip address 192.168.3.1 255.255.255.0

speed 1000

no negotiation auto

ipv6 address 2001:3::1/64

ospfv3 1 ipv6 area 0

interface Serial0/1/0

no ip address

shutdown

interface Serial0/1/1

no ip address

shutdown

interface GigabitEthernet0/2/0

no ip address

shutdown

negotiation auto

interface GigabitEthernet0/2/1

no ip address

shutdown

negotiation auto

interface GigabitEthernet0

vrf forwarding Mgmt-intf

no ip address

shutdown

negotiation auto

interface Vlan1

no ip address

shutdown

router ospfv3 1

router-id 3.3.3.3

address-family ipv6 unicast

exit-address-family

router ospf 1

router-id 3.3.3.3

network 192.168.2.0 0.0.0.255 area 0

network 192.168.3.0 0.0.0.255 area 0

ip forward-protocol nd

no ip http server

no ip http secure-server

ip tftp source-interface GigabitEthernet0

control-plane

line con 0

stopbits 1

line aux 0

stopbits 1

line vty 0 4

login

end

R3 IP Route:

O IA  192.168.0.0/24 [110/3] via 192.168.2.1, 01:04:39, GigabitEthernet0/0/0

O IA  192.168.1.0/24 [110/2] via 192.168.2.1, 01:04:39, GigabitEthernet0/0/0

192.168.2.0/24 is variably subnetted, 2 subnets, 2 masks

C        192.168.2.0/24 is directly connected, GigabitEthernet0/0/0

L        192.168.2.2/32 is directly connected, GigabitEthernet0/0/0

192.168.3.0/24 is variably subnetted, 2 subnets, 2 masks

C        192.168.3.0/24 is directly connected, GigabitEthernet0/0/1

L        192.168.3.1/32 is directly connected, GigabitEthernet0/0/1

O     192.168.4.0/24 [110/2] via 192.168.3.2, 01:01:51, GigabitEthernet0/0/1

O IA  192.168.5.0/24 [110/3] via 192.168.3.2, 00:58:55, GigabitEthernet0/0/1

O IA  192.168.6.0/24 [110/4] via 192.168.3.2, 00:14:40, GigabitEthernet0/0/1

O IA  192.168.7.0/24 [110/5] via 192.168.3.2, 00:13:53, GigabitEthernet0/0/1

R3 IPV6 Route:

OI  2001::/64 [110/2]

via FE80::227:90FF:FED4:F30, GigabitEthernet0/0/0

C   2001:3::/64 [0/0]

via GigabitEthernet0/0/1, directly connected

L   2001:3::1/128 [0/0]

via GigabitEthernet0/0/1, receive

O   2001:4::/64 [110/2]

via FE80::267E:12FF:FE55:5721, GigabitEthernet0/0/1

OI  2001:111::/64 [110/3]

via FE80::267E:12FF:FE55:5721, GigabitEthernet0/0/1

C   2001:DB8::/64 [0/0]

via GigabitEthernet0/0/0, directly connected

L   2001:DB8::2/128 [0/0]

via GigabitEthernet0/0/0, receive

OI  2001:DB8:ACAD::/64 [110/5]

via FE80::267E:12FF:FE55:5721, GigabitEthernet0/0/1

OI  2001:9999::/64 [110/3]

via FE80::227:90FF:FED4:F30, GigabitEthernet0/0/0

OI  2001:ACAD:3::/64 [110/4]

via FE80::267E:12FF:FE55:5721, GigabitEthernet0/0/1

L   FF00::/8 [0/0]

via Null0, receive

R4:

Building configuration...

Current configuration : 4095 bytes

Last configuration change at 11:07:35 UTC Wed Sep 16 2026

version 16.9

service timestamps debug datetime msec

service timestamps log datetime msec

platform qfp utilization monitor load 80

platform punt-keepalive disable-kernel-core

hostname R4

boot-start-marker

boot-end-marker

vrf definition Mgmt-intf

address-family ipv4

exit-address-family

address-family ipv6

exit-address-family

no aaa new-model

login on-success log

subscriber templating

vtp domain cisco

vtp mode transparent

ipv6 unicast-routing

multilink bundle-name authenticated

crypto pki trustpoint TP-self-signed-1275915594

enrollment selfsigned

subject-name cn=IOS-Self-Signed-Certificate-1275915594

revocation-check none

rsakeypair TP-self-signed-1275915594

crypto pki certificate chain TP-self-signed-1275915594

certificate self-signed 01

30820330 30820218 A0030201 02020101 300D0609 2A864886 F70D0101 05050030

31312F30 2D060355 04031326 494F532D 53656C66 2D536967 6E65642D 43657274

69666963 6174652D 31323735 39313535 3934301E 170D3236 30393134 31303136

35375A17 0D333030 31303130 30303030 305A3031 312F302D 06035504 03132649

4F532D53 656C662D 5369676E 65642D43 65727469 66696361 74652D31 32373539

31353539 34308201 22300D06 092A8648 86F70D01 01010500 0382010F 00308201

0A028201 01009EDC 6D7CA587 B26091A9 277BB7D0 0C001D01 D24EE4DE F0BE3F09

B6252B83 892F4FFF D1C4350D FA047945 C761CA8F 349F3081 EEC2FAAE 7DA98EE9

DCA3FAC7 4334B689 74521CC7 4A02A402 163A70E9 FE0E33C9 4167FE8E 711CA455

A635A046 130B9766 E46F9F15 612EDF0C 3E3CE067 E617AED8 0D034245 3F281093

749E603B 8A2A1C50 26D1E94D 68A6D416 55E75EA4 59B0A486 7C48DF9C 941315BC

0285E523 B55B1DA0 5E45D0A9 6D57328F 0834FDAC 2705093C F4BC4BFD 8B0F33A1

3235B193 2D660B4E 98C2282C 32FE28EB F4411296 D8A8021F 89AE5A57 F393739F

5D2442C4 7DCAA9B6 7822ED86 184D1C0C 86F217A4 A8100DD4 9783F415 21DF061C

B14AFD0D EC4B0203 010001A3 53305130 0F060355 1D130101 FF040530 030101FF

301F0603 551D2304 18301680 14D96A5A B31B64E4 B75F272A 98AE8EA4 BD1BE585

5C301D06 03551D0E 04160414 D96A5AB3 1B64E4B7 5F272A98 AE8EA4BD 1BE5855C

300D0609 2A864886 F70D0101 05050003 82010100 0D0DA4CE C4960240 B4DD60DF

2EEC891E 9C77FB00 244AB95A 8B1C962A 50996A88 60E39E02 D3D49295 5B9EA543

1550A1D2 9552C429 C943356F BB3F13A8 F426CCC9 A458A803 B990DC1E 5A3E8DAB

6D447777 E6A2BB32 CF9D7925 13E422FF 2DB24AB9 2DB1BDCB 193E332C BA460806

BE83D3D1 B621F806 D2DA7FE6 D8A8F005 E0E22668 8323DC62 831CB875 F25334FD

B52DB023 42AA6941 F16D1A73 63847470 065DB1D5 CDDF6F93 8B456E20 D5533740

309756DB 6D3CF646 38FF3FB8 91B6D21D AE0E381E 6BF453B2 8A75D887 0796D635

D6351B2D F8BDB70A F0171CA4 BA4F4778 8629E633 60A04CC4 9206EFAB 897C3058

B5628FB6 79A3536B CC0D195E 7F699642 8106DF45

quit

license udi pid ISR4321/K9 sn FDO214811ZM

no license smart enable

diagnostic bootup level minimal

spanning-tree extend system-id

redundancy

mode none

interface GigabitEthernet0/0/0

ip address 192.168.4.1 255.255.255.0

speed 1000

no negotiation auto

ipv6 address 2001:4::1/64

ipv6 ospf 1 area 0

interface GigabitEthernet0/0/1

ip address 192.168.3.2 255.255.255.0

speed 1000

no negotiation auto

ipv6 address 2001:3::2/64

ipv6 ospf 1 area 0

interface Serial0/1/0

no ip address

shutdown

interface Serial0/1/1

no ip address

shutdown

interface GigabitEthernet0/2/0

no ip address

shutdown

negotiation auto

interface GigabitEthernet0/2/1

no ip address

shutdown

negotiation auto

interface GigabitEthernet0

vrf forwarding Mgmt-intf

no ip address

shutdown

negotiation auto

router ospfv3 1

router-id 4.4.4.4

address-family ipv6 unicast

exit-address-family

router ospf 1

router-id 4.4.4.4

network 192.168.3.0 0.0.0.255 area 0

network 192.168.4.0 0.0.0.255 area 0

ip forward-protocol nd

ip http server

ip http authentication local

ip http secure-server

ip tftp source-interface GigabitEthernet0

control-plane

line con 0

transport input none

stopbits 1

line aux 0

stopbits 1

line vty 0 4

login

end

R4 IP Route:

O IA  192.168.0.0/24 [110/4] via 192.168.3.1, 01:04:00, GigabitEthernet0/0/1

O IA  192.168.1.0/24 [110/3] via 192.168.3.1, 01:04:00, GigabitEthernet0/0/1

O     192.168.2.0/24 [110/2] via 192.168.3.1, 01:04:00, GigabitEthernet0/0/1

192.168.3.0/24 is variably subnetted, 2 subnets, 2 masks

C        192.168.3.0/24 is directly connected, GigabitEthernet0/0/1

L        192.168.3.2/32 is directly connected, GigabitEthernet0/0/1

192.168.4.0/24 is variably subnetted, 2 subnets, 2 masks

C        192.168.4.0/24 is directly connected, GigabitEthernet0/0/0

L        192.168.4.1/32 is directly connected, GigabitEthernet0/0/0

O IA  192.168.5.0/24 [110/2] via 192.168.4.2, 00:59:54, GigabitEthernet0/0/0

O IA  192.168.6.0/24 [110/3] via 192.168.4.2, 00:15:34, GigabitEthernet0/0/0

O IA  192.168.7.0/24 [110/4] via 192.168.4.2, 00:14:46, GigabitEthernet0/0/0

R4 IPV6 Route:

OI  2001::/64 [110/3]

via FE80::B6A8:B9FF:FE47:9471, GigabitEthernet0/0/1

C   2001:3::/64 [0/0]

via GigabitEthernet0/0/1, directly connected

L   2001:3::2/128 [0/0]

via GigabitEthernet0/0/1, receive

C   2001:4::/64 [0/0]

via GigabitEthernet0/0/0, directly connected

L   2001:4::1/128 [0/0]

via GigabitEthernet0/0/0, receive

OI  2001:111::/64 [110/2]

via FE80::CE7F:76FF:FE83:16D0, GigabitEthernet0/0/0

O   2001:DB8::/64 [110/2]

via FE80::B6A8:B9FF:FE47:9471, GigabitEthernet0/0/1

OI  2001:DB8:ACAD::/64 [110/4]

via FE80::CE7F:76FF:FE83:16D0, GigabitEthernet0/0/0

OI  2001:9999::/64 [110/4]

via FE80::B6A8:B9FF:FE47:9471, GigabitEthernet0/0/1

OI  2001:ACAD:3::/64 [110/3]

via FE80::CE7F:76FF:FE83:16D0, GigabitEthernet0/0/0

L   FF00::/8 [0/0]

via Null0, receive

R5:

Building configuration...

Current configuration : 4065 bytes

Last configuration change at 16:35:11 UTC Wed Sep 16 2026

version 16.9

service timestamps debug datetime msec

service timestamps log datetime msec

platform qfp utilization monitor load 80

no platform punt-keepalive disable-kernel-core

platform hardware throughput level 100000

hostname R5

boot-start-marker

boot system flash bootflash:isr4300-universalk9.16.09.08.SPA.bin

boot-end-marker

vrf definition Mgmt-intf

address-family ipv4

exit-address-family

address-family ipv6

exit-address-family

no aaa new-model

ip dhcp pool webuidhcp

login on-success log

subscriber templating

vtp domain cisco

vtp mode transparent

ipv6 unicast-routing

multilink bundle-name authenticated

crypto pki trustpoint TP-self-signed-2219300048

enrollment selfsigned

subject-name cn=IOS-Self-Signed-Certificate-2219300048

revocation-check none

rsakeypair TP-self-signed-2219300048

crypto pki certificate chain TP-self-signed-2219300048

certificate self-signed 01

30820330 30820218 A0030201 02020101 300D0609 2A864886 F70D0101 05050030

31312F30 2D060355 04031326 494F532D 53656C66 2D536967 6E65642D 43657274

69666963 6174652D 32323139 33303030 3438301E 170D3236 30393135 31353036

35315A17 0D333030 31303130 30303030 305A3031 312F302D 06035504 03132649

4F532D53 656C662D 5369676E 65642D43 65727469 66696361 74652D32 32313933

30303034 38308201 22300D06 092A8648 86F70D01 01010500 0382010F 00308201

0A028201 01009D89 387C15BA 0C38D5C4 8DCFB7A2 A5467837 78EE88FC 2101E9C7

6EDA9192 1B32973C 5219BF06 0C47B4DB D4E73E9A 70C26F4C B6C2A179 25B81A30

06E7E7B8 65A5AC98 940725D7 D7493335 64344904 7999513A 2E154CC9 2C7CE010

6B238694 9BB04D1E 9CD20169 FFDAE798 D735BEB8 886CD47E 8FC5A207 2AAD5EC1

A8A2B7A3 D1B25B96 63B5C37E 582A9E9E 95FFE1F2 74CA5FBF 02442E4D 9DDBE94C

55701674 0D14848C 565B4300 5B0BA3AA C14D1637 6ED550D3 D8F0A0F7 FCE1D2A0

E30D1097 A1E67DED 5811F6F6 ED63E4DA 42B7AC71 A1A00CDE 89AEDF7D 001965EC

6CBAE070 9067511B A81C9870 8CF18B4B 06FA6BAB 2F0A72E0 C47ED20F 20A4AFCB

69DB447A 441B0203 010001A3 53305130 0F060355 1D130101 FF040530 030101FF

301F0603 551D2304 18301680 14C111C6 C9F48363 4237D726 5C34C653 4759BDEB

E1301D06 03551D0E 04160414 C111C6C9 F4836342 37D7265C 34C65347 59BDEBE1

300D0609 2A864886 F70D0101 05050003 82010100 923D83D1 34CF690C 89EA7539

5606FC2E 2CFB604B 5F12F060 C8C85D4D 70CF7C78 4D0B6793 0C26CB5A B051F040

3EE4A14F 08D7545F B1D2576D B3E66D6E 3147D764 A95C2490 09066C4E EDB775A4

F8F480D3 D16EB759 78E84759 EBBAD57D C6B168A8 6713778A 204BA09A 2276D20D

D145D2FE FBE9D63F 4099E055 AA095913 6EC286B6 969D3EF5 72115D20 A71629D8

483530B6 0F68A80E A36074E1 4A7B7A02 34ECA594 3022427D CD180B82 8AF8563D

D6F9DA40 1B4D6E7B 48072BBF 0A7A31F1 B5CD4BB0 EA5F03EF BEDF4036 7A5A2B19

B05DF77D 74CD9118 361BE11B 0E3D9F78 3BA1E098 95DB5ACD F50977F7 CC8D0D68

BC8CBCA7 0E4796D6 EA010564 2A0B143E 0B461C19

quit

license udi pid ISR4321/K9 sn FLM240607T3

no license smart enable

diagnostic bootup level minimal

spanning-tree extend system-id

redundancy

mode none

interface GigabitEthernet0/0/0

ip address 192.168.4.2 255.255.255.0

speed 1000

no negotiation auto

ipv6 address 2001:4::2/64

ipv6 enable

ospfv3 1 ipv6 area 0

interface GigabitEthernet0/0/1

ip address 192.168.5.1 255.255.255.0

speed 1000

no negotiation auto

ipv6 address 2001:111::1/64

ipv6 enable

ospfv3 1 ipv6 area 2

interface GigabitEthernet0

vrf forwarding Mgmt-intf

no ip address

shutdown

negotiation auto

router ospfv3 1

router-id 5.5.5.5

address-family ipv4 unicast

exit-address-family

address-family ipv6 unicast

exit-address-family

router ospf 1

router-id 5.5.5.5

network 192.168.4.0 0.0.0.255 area 0

network 192.168.5.0 0.0.0.255 area 2

ip forward-protocol nd

ip http server

ip http authentication local

ip http secure-server

ip tftp source-interface GigabitEthernet0

control-plane

line con 0

transport input none

stopbits 1

line aux 0

stopbits 1

line vty 0 4

login

end

R5 IP Route:

O IA  192.168.0.0/24 [110/5] via 192.168.4.1, 01:01:45, GigabitEthernet0/0/0

O IA  192.168.1.0/24 [110/4] via 192.168.4.1, 01:01:45, GigabitEthernet0/0/0

O     192.168.2.0/24 [110/3] via 192.168.4.1, 01:01:45, GigabitEthernet0/0/0

O     192.168.3.0/24 [110/2] via 192.168.4.1, 01:01:45, GigabitEthernet0/0/0

192.168.4.0/24 is variably subnetted, 2 subnets, 2 masks

C        192.168.4.0/24 is directly connected, GigabitEthernet0/0/0

L        192.168.4.2/32 is directly connected, GigabitEthernet0/0/0

192.168.5.0/24 is variably subnetted, 2 subnets, 2 masks

C        192.168.5.0/24 is directly connected, GigabitEthernet0/0/1

L        192.168.5.1/32 is directly connected, GigabitEthernet0/0/1

O     192.168.6.0/24 [110/2] via 192.168.5.2, 00:15:57, GigabitEthernet0/0/1

O     192.168.7.0/24 [110/3] via 192.168.5.2, 00:15:52, GigabitEthernet0/0/1

R5 IPV6 Route:

OI  2001::/64 [110/4]

via FE80::267E:12FF:FE55:5720, GigabitEthernet0/0/0

O   2001:3::/64 [110/2]

via FE80::267E:12FF:FE55:5720, GigabitEthernet0/0/0

C   2001:4::/64 [0/0]

via GigabitEthernet0/0/0, directly connected

L   2001:4::2/128 [0/0]

via GigabitEthernet0/0/0, receive

C   2001:111::/64 [0/0]

via GigabitEthernet0/0/1, directly connected

L   2001:111::1/128 [0/0]

via GigabitEthernet0/0/1, receive

O   2001:DB8::/64 [110/3]

via FE80::267E:12FF:FE55:5720, GigabitEthernet0/0/0

O   2001:DB8:ACAD::/64 [110/3]

via FE80::521C:B0FF:FE42:AF81, GigabitEthernet0/0/1

OI  2001:9999::/64 [110/5]

via FE80::267E:12FF:FE55:5720, GigabitEthernet0/0/0

O   2001:ACAD:3::/64 [110/2]

via FE80::521C:B0FF:FE42:AF81, GigabitEthernet0/0/1

L   FF00::/8 [0/0]

via Null0, receive

R6:

Building configuration...

Current configuration : 1958 bytes

Last configuration change at 15:37:02 UTC Fri Sep 25 2026

version 15.5

service timestamps debug datetime msec

service timestamps log datetime msec

no platform punt-keepalive disable-kernel-core

hostname R6

boot-start-marker

boot-end-marker

vrf definition Mgmt-intf

address-family ipv4

exit-address-family

address-family ipv6

exit-address-family

no aaa new-model

ipv6 unicast-routing

subscriber templating

vtp domain cisco

vtp mode transparent

multilink bundle-name authenticated

license udi pid ISR4321/K9 sn FDO214913GF

license boot level securityk9

spanning-tree extend system-id

redundancy

mode none

vlan internal allocation policy ascending

vlan 10,20

interface GigabitEthernet0/0/0

ip address 192.168.6.1 255.255.255.0

speed 1000

no negotiation auto

ipv6 address 2001:ACAD:3::6/64

ipv6 enable

ospfv3 1 ipv6 area 2

interface GigabitEthernet0/0/1

ip address 192.168.5.2 255.255.255.0

speed 1000

no negotiation auto

ipv6 address 2001:111::3/64

ipv6 enable

ospfv3 1 ipv6 area 2

interface Serial0/1/0

no ip address

shutdown

interface Serial0/1/1

no ip address

shutdown

interface GigabitEthernet0/2/0

no ip address

shutdown

negotiation auto

interface GigabitEthernet0/2/1

no ip address

shutdown

negotiation auto

interface GigabitEthernet0

vrf forwarding Mgmt-intf

no ip address

shutdown

negotiation auto

interface Vlan1

no ip address

shutdown

router ospfv3 1

router-id 6.6.6.6

address-family ipv4 unicast

exit-address-family

address-family ipv6 unicast

exit-address-family

router ospf 1

router-id 6.6.6.6

network 192.168.5.0 0.0.0.255 area 2

network 192.168.6.0 0.0.0.255 area 2

ip forward-protocol nd

no ip http server

no ip http secure-server

ip tftp source-interface GigabitEthernet0

control-plane

line con 0

stopbits 1

line aux 0

stopbits 1

line vty 0 4

login

end

R6 IP Route:

O IA  192.168.0.0/24 [110/6] via 192.168.5.1, 01:01:48, GigabitEthernet0/0/1

O IA  192.168.1.0/24 [110/5] via 192.168.5.1, 01:01:48, GigabitEthernet0/0/1

O IA  192.168.2.0/24 [110/4] via 192.168.5.1, 01:01:48, GigabitEthernet0/0/1

O IA  192.168.3.0/24 [110/3] via 192.168.5.1, 01:01:48, GigabitEthernet0/0/1

O IA  192.168.4.0/24 [110/2] via 192.168.5.1, 01:01:48, GigabitEthernet0/0/1

192.168.5.0/24 is variably subnetted, 2 subnets, 2 masks

C        192.168.5.0/24 is directly connected, GigabitEthernet0/0/1

L        192.168.5.2/32 is directly connected, GigabitEthernet0/0/1

192.168.6.0/24 is variably subnetted, 2 subnets, 2 masks

C        192.168.6.0/24 is directly connected, GigabitEthernet0/0/0

L        192.168.6.1/32 is directly connected, GigabitEthernet0/0/0

O     192.168.7.0/24 [110/2] via 192.168.6.2, 00:16:44, GigabitEthernet0/0/0

R6 IPV6 Route:

OI  2001::/64 [110/5]

via FE80::CE7F:76FF:FE83:16D1, GigabitEthernet0/0/1

OI  2001:3::/64 [110/3]

via FE80::CE7F:76FF:FE83:16D1, GigabitEthernet0/0/1

OI  2001:4::/64 [110/2]

via FE80::CE7F:76FF:FE83:16D1, GigabitEthernet0/0/1

C   2001:111::/64 [0/0]

via GigabitEthernet0/0/1, directly connected

L   2001:111::3/128 [0/0]

via GigabitEthernet0/0/1, receive

OI  2001:DB8::/64 [110/4]

via FE80::CE7F:76FF:FE83:16D1, GigabitEthernet0/0/1

O   2001:DB8:ACAD::/64 [110/2]

via FE80::6E13:D5FF:FE20:BE64, GigabitEthernet0/0/0

OI  2001:9999::/64 [110/6]

via FE80::CE7F:76FF:FE83:16D1, GigabitEthernet0/0/1

C   2001:ACAD:3::/64 [0/0]

via GigabitEthernet0/0/0, directly connected

L   2001:ACAD:3::6/128 [0/0]

via GigabitEthernet0/0/0, receive

L   FF00::/8 [0/0]

via Null0, receive

R7(MLS):

Building configuration...

Current configuration : 8948 bytes

Last configuration change at 14:00:59 UTC Fri Sep 25 2026

version 16.9

no service pad

service timestamps debug datetime msec

service timestamps log datetime msec

Call-home is enabled by Smart-Licensing.

service call-home

no platform punt-keepalive disable-kernel-core

hostname MLS-R7

vrf definition Mgmt-vrf

address-family ipv4

exit-address-family

address-family ipv6

exit-address-family

no aaa new-model

switch 1 provision c9200l-24t-4g

ip routing

ip arp entry learn 10240

login on-success log

ipv6 unicast-routing

call-home

If contact email address in call-home is configured as sch-smart-licensing@cisco.com

the email address configured in Cisco Smart License Portal will be used as contact email address to send SCH notifications.

contact-email-addr sch-smart-licensing@cisco.com

profile "CiscoTAC-1"

active

destination transport-method http

no destination transport-method email

crypto pki trustpoint SLA-TrustPoint

enrollment pkcs12

revocation-check crl

crypto pki trustpoint TP-self-signed-3874827068

enrollment selfsigned

subject-name cn=IOS-Self-Signed-Certificate-3874827068

revocation-check none

rsakeypair TP-self-signed-3874827068

crypto pki certificate chain SLA-TrustPoint

certificate ca 01

30820321 30820209 A0030201 02020101 300D0609 2A864886 F70D0101 0B050030

32310E30 0C060355 040A1305 43697363 6F312030 1E060355 04031317 43697363

6F204C69 63656E73 696E6720 526F6F74 20434130 1E170D31 33303533 30313934

3834375A 170D3338 30353330 31393438 34375A30 32310E30 0C060355 040A1305

43697363 6F312030 1E060355 04031317 43697363 6F204C69 63656E73 696E6720

526F6F74 20434130 82012230 0D06092A 864886F7 0D010101 05000382 010F0030

82010A02 82010100 A6BCBD96 131E05F7 145EA72C 2CD686E6 17222EA1 F1EFF64D

CBB4C798 212AA147 C655D8D7 9471380D 8711441E 1AAF071A 9CAE6388 8A38E520

1C394D78 462EF239 C659F715 B98C0A59 5BBB5CBD 0CFEBEA3 700A8BF7 D8F256EE

4AA4E80D DB6FD1C9 60B1FD18 FFC69C96 6FA68957 A2617DE7 104FDC5F EA2956AC

7390A3EB 2B5436AD C847A2C5 DAB553EB 69A9A535 58E9F3E3 C0BD23CF 58BD7188

68E69491 20F320E7 948E71D7 AE3BCC84 F10684C7 4BC8E00F 539BA42B 42C68BB7

C7479096 B4CB2D62 EA2F505D C7B062A4 6811D95B E8250FC4 5D5D5FB8 8F27D191

C55F0D76 61F9A4CD 3D992327 A8BB03BD 4E6D7069 7CBADF8B DF5F4368 95135E44

DFC7C6CF 04DD7FD1 02030100 01A34230 40300E06 03551D0F 0101FF04 04030201

06300F06 03551D13 0101FF04 05300301 01FF301D 0603551D 0E041604 1449DC85

4B3D31E5 1B3E6A17 606AF333 3D3B4C73 E8300D06 092A8648 86F70D01 010B0500

03820101 00507F24 D3932A66 86025D9F E838AE5C 6D4DF6B0 49631C78 240DA905

604EDCDE FF4FED2B 77FC460E CD636FDB DD44681E 3A5673AB 9093D3B1 6C9E3D8B

D98987BF E40CBD9E 1AECA0C2 2189BB5C 8FA85686 CD98B646 5575B146 8DFC66A8

467A3DF4 4D565700 6ADF0F0D CF835015 3C04FF7C 21E878AC 11BA9CD2 55A9232C

7CA7B7E6 C1AF74F6 152E99B7 B1FCF9BB E973DE7F 5BDDEB86 C71E3B49 1765308B

5FB0DA06 B92AFE7F 494E8A9E 07B85737 F3A58BE1 1A48A229 C37C1E69 39F08678

80DDCD16 D6BACECA EEBC7CF9 8428787B 35202CDC 60E4616A B623CDBD 230E3AFB

418616A9 4093E049 4D10AB75 27E86F73 932E35B5 8862FDAE 0275156F 719BB2F0

D697DF7F 28

quit

crypto pki certificate chain TP-self-signed-3874827068

certificate self-signed 01

30820330 30820218 A0030201 02020101 300D0609 2A864886 F70D0101 05050030

31312F30 2D060355 04031326 494F532D 53656C66 2D536967 6E65642D 43657274

69666963 6174652D 33383734 38323730 3638301E 170D3236 30393234 31353030

32395A17 0D333030 31303130 30303030 305A3031 312F302D 06035504 03132649

4F532D53 656C662D 5369676E 65642D43 65727469 66696361 74652D33 38373438

32373036 38308201 22300D06 092A8648 86F70D01 01010500 0382010F 00308201

0A028201 0100B9D0 F925F236 6BA3CE31 22AF4FD7 8D3B9509 4913A0CA F1C50BB8

DA013A71 FD2A32C6 2FCB5600 EF48F220 AAB1718C 3C803566 CC8CB591 538097E3

6F4D658C 5163A96C 600479F6 EC430B9A 7EF90FA0 7EB20FA9 133A101E BED9B33B

2E78A317 F3A83CDE 54A6D044 4F5DE581 3F936800 D1FFB65A BAB0078B B73480B7

27E51E90 EBDB4D11 1AED2A37 D4999B65 23CC4D35 C9647E6B F00385B9 89F89ED8

EB0EC156 B23969F4 1D01B3DA 5E0E239D 73610E41 4F9AD942 E18AA8C9 E07551C1

46776B68 9B24F4AC C5ED8BD1 47B47563 0090776F 629F6340 32310A64 DA303885

69A36418 3A0D27E1 5B0D2CB8 57D5F992 FE94C665 875A1BB4 BCD2FC01 41E6B5CB

9E83826C BE230203 010001A3 53305130 0F060355 1D130101 FF040530 030101FF

301F0603 551D2304 18301680 1488B3F1 913E66AD F1C92C72 96BC0371 ECB356F2

ED301D06 03551D0E 04160414 88B3F191 3E66ADF1 C92C7296 BC0371EC B356F2ED

300D0609 2A864886 F70D0101 05050003 82010100 1FBE6335 D6BFF237 55EB3F39

4BB92EF7 DDCF7355 A5D5A9DC 4C68FF11 8D7A1009 148F8930 BF962B53 DA5453D7

D87F1956 C2F5880D C2775442 A3368DA8 85889E09 17715B90 C49BA7F2 B1FBC3C2

BCC0A627 61BF9F7C F2FF29E5 138D8665 94D458E7 8DCA3A9F 68BA3876 B8AC3C64

20457183 6838A643 B512A2AC 0A12882B 6071B4CE 94750D3E 9A437DFA 391F344C

6E7FCB50 B676C714 C9CA5839 1002089B 67A80DCA BF131512 5DA6E1F5 76ECE087

428B5208 749996D6 EB2ABC24 76E5EC1E 52AE1257 496D0F23 DBA5F45B B47A59A3

D88EA9DA 1FD4FF12 2060362E F6E50FF8 4E611C6A 80974FDC 3AC748E4 BD175D45

3FF2DCE6 59BE1D56 D288B987 978374D7 C0730CF2

quit

license boot level network-essentials addon dna-essentials

diagnostic bootup level minimal

spanning-tree mode rapid-pvst

spanning-tree extend system-id

redundancy

mode sso

class-map match-any system-cpp-police-topology-control

description Topology control

class-map match-any system-cpp-police-sw-forward

description Sw forwarding, L2 LVX data, LOGGING

class-map match-any system-cpp-default

description Inter FED, EWLC control, EWLC data

class-map match-any system-cpp-police-sys-data

description Learning cache ovfl, High Rate App, Exception, EGR Exception, NFL SAMPLED DATA, RPF Failed

class-map match-any system-cpp-police-punt-webauth

description Punt Webauth

class-map match-any system-cpp-police-l2lvx-control

description L2 LVX control packets

class-map match-any system-cpp-police-forus

description Forus Address resolution and Forus traffic

class-map match-any system-cpp-police-multicast-end-station

description MCAST END STATION

class-map match-any system-cpp-police-multicast

description Transit Traffic and MCAST Data

class-map match-any system-cpp-police-l2-control

description L2 control

class-map match-any system-cpp-police-dot1x-auth

description DOT1X Auth

class-map match-any system-cpp-police-data

description ICMP redirect, ICMP_GEN and BROADCAST

class-map match-any system-cpp-police-stackwise-virt-control

description Stackwise Virtual

class-map match-any non-client-nrt-class

class-map match-any system-cpp-police-routing-control

description Routing control and Low Latency

class-map match-any system-cpp-police-protocol-snooping

description Protocol snooping

class-map match-any system-cpp-police-dhcp-snooping

description DHCP snooping

class-map match-any system-cpp-police-system-critical

description System Critical and Gold Pkt

policy-map system-cpp-policy

interface GigabitEthernet0/0

vrf forwarding Mgmt-vrf

no ip address

shutdown

negotiation auto

interface GigabitEthernet1/0/1

no switchport

ip address 192.168.6.2 255.255.255.0

ipv6 address 2001:ACAD:3::7/64

ipv6 enable

ospfv3 1 ipv6 area 2

interface GigabitEthernet1/0/2

no switchport

ip address 192.168.7.1 255.255.255.0

ipv6 address 2001:DB8:ACAD::1/64

ipv6 enable

ospfv3 1 ipv6 area 2

interface GigabitEthernet1/0/3

switchport trunk native vlan 7

switchport mode trunk

interface GigabitEthernet1/0/4

switchport access vlan 10

switchport mode access

interface GigabitEthernet1/0/5

interface GigabitEthernet1/0/6

interface GigabitEthernet1/0/7

interface GigabitEthernet1/0/8

interface GigabitEthernet1/0/9

interface GigabitEthernet1/0/10

interface GigabitEthernet1/0/11

interface GigabitEthernet1/0/12

interface GigabitEthernet1/0/13

interface GigabitEthernet1/0/14

interface GigabitEthernet1/0/15

interface GigabitEthernet1/0/16

interface GigabitEthernet1/0/17

interface GigabitEthernet1/0/18

interface GigabitEthernet1/0/19

interface GigabitEthernet1/0/20

interface GigabitEthernet1/0/21

interface GigabitEthernet1/0/22

interface GigabitEthernet1/0/23

interface GigabitEthernet1/0/24

interface GigabitEthernet1/1/1

interface GigabitEthernet1/1/2

interface GigabitEthernet1/1/3

interface GigabitEthernet1/1/4

interface Vlan1

no ip address

shutdown

router ospfv3 1

address-family ipv6 unicast

exit-address-family

router ospf 1

router-id 7.7.7.7

network 192.168.6.0 0.0.0.255 area 2

network 192.168.7.0 0.0.0.255 area 2

ip forward-protocol nd

ip http server

ip http authentication local

ip http secure-server

control-plane

service-policy input system-cpp-policy

line con 0

stopbits 1

line aux 0

stopbits 1

line vty 0 4

login

line vty 5 15

login

end

R7(MLS) IP Route:

O IA  192.168.0.0/24 [110/7] via 192.168.6.1, 00:18:27, GigabitEthernet1/0/1

O IA  192.168.1.0/24 [110/6] via 192.168.6.1, 00:18:27, GigabitEthernet1/0/1

O IA  192.168.2.0/24 [110/5] via 192.168.6.1, 00:18:27, GigabitEthernet1/0/1

O IA  192.168.3.0/24 [110/4] via 192.168.6.1, 00:18:27, GigabitEthernet1/0/1

O IA  192.168.4.0/24 [110/3] via 192.168.6.1, 00:18:27, GigabitEthernet1/0/1

O     192.168.5.0/24 [110/2] via 192.168.6.1, 00:18:27, GigabitEthernet1/0/1

192.168.6.0/24 is variably subnetted, 2 subnets, 2 masks

C        192.168.6.0/24 is directly connected, GigabitEthernet1/0/1

L        192.168.6.2/32 is directly connected, GigabitEthernet1/0/1

192.168.7.0/24 is variably subnetted, 2 subnets, 2 masks

C        192.168.7.0/24 is directly connected, GigabitEthernet1/0/2

L        192.168.7.1/32 is directly connected, GigabitEthernet1/0/2

R7(MLS) IPv6 Route:

OI  2001::/64 [110/6]

via FE80::521C:B0FF:FE42:AF80, GigabitEthernet1/0/1

OI  2001:3::/64 [110/4]

via FE80::521C:B0FF:FE42:AF80, GigabitEthernet1/0/1

OI  2001:4::/64 [110/3]

via FE80::521C:B0FF:FE42:AF80, GigabitEthernet1/0/1

O   2001:111::/64 [110/2]

via FE80::521C:B0FF:FE42:AF80, GigabitEthernet1/0/1

OI  2001:DB8::/64 [110/5]

via FE80::521C:B0FF:FE42:AF80, GigabitEthernet1/0/1

C   2001:DB8:ACAD::/64 [0/0]

via GigabitEthernet1/0/2, directly connected

L   2001:DB8:ACAD::1/128 [0/0]

via GigabitEthernet1/0/2, receive

OI  2001:9999::/64 [110/7]

via FE80::521C:B0FF:FE42:AF80, GigabitEthernet1/0/1

C   2001:ACAD:3::/64 [0/0]

via GigabitEthernet1/0/1, directly connected

L   2001:ACAD:3::7/128 [0/0]

via GigabitEthernet1/0/1, receive

L   FF00::/8 [0/0]

via Null0, receive

Proof that connectivity is established between OSPF areas:

Pings from PCA to PCB and PCB to PCA through ipv4 and ipv6:

![Lab Figure 4](images/ccnp-multi-area-ospf/image4.png)

![Lab Figure 5](images/ccnp-multi-area-ospf/image5.png)

Tracert from PCA to PCB and PCB to PCA through ipv4 and ipv6:

![Lab Figure 6](images/ccnp-multi-area-ospf/image6.png)

![Lab Figure 7](images/ccnp-multi-area-ospf/image7.png)

![Lab Figure 8](images/ccnp-multi-area-ospf/image8.png)

Problems and Solutions We Had during Lab:

Throughout the lab, several problems popped out and we had to solve them to successfully configure the network.  The first problem we encountered was the configurations from other classes were mixed up with ours, leaving multiple IP addresses and OSPF bugs on the interfaces. To solve this, we removed all configurations left by other classes and saved our configurations in our notes so we could recover if it gets messed up again. We also double check the configurations each time we enter the classroom. The second problem I had was that I couldn't recall how to configure OSPF during the first couple days of school. So I solved this by brainstorming my way through it, if I still can’t recall the commands, I then will search online or ask the teacher for additional help.

The third problem occurred when we couldn’t connect the PC to the router and I was unable to use putty for configurations. After searching for and eliminating the possible causes of the connection issue, I found that I was missing an adapter between the PC and the router, and that the cable connected to the router was faulty which no longer worked, so I asked my teacher Mr. Mason for some materials, and repaired the cable. The fourth problem happened when we tried to add PC0 to R1’s area (Area 1), but the connection was not established. After going through R1’s configurations, we found that the OSPF network configuration between the PCs and Routers devices. We added the missing network to the OSPF configuration, and the connection worked.

Finally, when we tried to add PC1 to the switch through inter-VLAN routing, the route between switch’s VLAN interface and R6 didn’t work. After checking the VLAN interface configured on the switch, I went to check the routers and discovered that sub-interface wasn’t configured on the router connecting to the switch. So, I quickly configured the sub-interface and fixed the connection and ensured the encapsulation dot1q command was used for the sub-interface. Ultimately, these problems helped us identify configuration mistakes, troubleshoot connection issues, and improve our understanding of OSPF and inter-VLAN routing.

Conclusion:

This lab was the first lab for my CCNP class, it demonstrates to me how CCNP is different from CCNA where you must make the topology, the configurations and trouble shoot yourself. I also learned how to make a multi-Area OSPF and learned that different configurations like OSPF and inter-VLANs could function at the same time. Even though I had lots of mistakes during configuration, especially the VLAN configurations, it was clear that my trouble shooting skills became better.
