![Lab Figure 1](images/ccnp-bgp-redistribution/image1.jpeg)

CCNP BGP Route Lab

By Caleb Lee

![Lab Figure 2](images/ccnp-bgp-redistribution/image2.png)

Purpose:

The purpose of this lab is to learn how BGP (Border Gateway Routing protocol) routing works and how it communicates with other routing protocols to exchange information across the whole network. This lab focused on configuring BGP across multiple Autonomous systems, redistributing routes between BGP, OSPF, EIGRP, and IS-IS routing protocols, with connectivity using both ipv4 and ipv6. Another main purpose this lab has is to learn about how BGP attributes such as Weight, AS Path and Local Preference affect the rote selection process. Throughout the lab, we learn about how different routing protocols work together, and how network admins control the routes traffic take.

Background Information:

OSPF (Open Shortest Path First) routing protocol is the first step of my lab. It is a routing protocol that lets routers share information and routes to other routers. It is commonly used within large organizations to help routers find the fastest and most efficient path for data traffic. OSPF works by making routers exchange information and routes with neighbors in the same Area (sub sections divided from a network), whereas neighbors are adjacent routers that are also configured for OSPF routing. In each Area, the Shortest Path First (SPF) algorithm also known as Dijkstra’s algorithm is applied and it determines the best route, then the routes are saved into the Link State Data Base (LSDB), which is a complete topological map of an OSPF network stored in the router’s memory, later shared and synchronized with other routers. The second routing protocol I focused on is the EIGRP routing protocol (Enhanced Interior Gateway Routing Protocol). EIGRP is an advanced routing protocol developed by Cisco that allows routers to exchange information and find efficient paths through a network. Different from OSPF, it uses an algorithm called DUAL (Diffusing Update Algorithm) to calculate the best routes and find backup routes when the primary route goes down. Unlike other routing protocols, EIGRP doesn’t constantly exchange the entire routing table to neighbor routers, instead it sends updates when changes occur, this helps reduce unnecessary network traffic. EIGRP uses not only bandwidth but also other factors like delay and reliability to calculate the metric used to select the best route. The third routing protocol I configured in this lab is the IS-IS (Intermediate System to Intermediate System) routing protocol. Similar to OSPF, this routing protocol builds a map of network connection and uses the SPF algorithm to calculate the shortest routes across destinations. Different from OSPF, IS-IS routing protocol divides the network into 2 levels, which level 1 handles intra-Area routes and level 2 handles inter-Area routes. Normally both levels are enabled on routers and routers will be able to get all routes across the network. This routing protocol is commonly used in large service provider networks because of its flexibility and scalability. The final and hardest part of the lab is to configure the BGP (Border Gateway Protocol) routing protocol onto routers. BGP is the primary routing protocol used to exchange routing information between different Autonomous Systems (AS). An autonomous system is a group of routers in a network managed under a common routing policy, such as managed by the ISP. Unlike OSPF and EIGRP, which are primarily designed to route traffic within an organization, BGP is designed to exchange routes between independently managed networks such as routing between OSPF and EIGRP. It is the core protocol for this lab. BGP uses information like AS numbers and routing attributes to determine the routes and which routes should be preferred to pass traffic. There are two main types of BGP, the Internal BGP (iBGP) which exchanges routes in the same AS, and the External BGP (eBGP), which exchanges routes between different ASs. In this lab, we focus on configuring eBGP between other routing protocols.  One of the spotlights of our lab is the configuration of BGP routing attributes. Routing attributes are characteristics that could be modified and used by routers to choose which route should be preferred. There are dozens of routing attributes that could be modified, in our lab we focus on 3 primary ones, the weight, local preference, and AS Path Prepending. Weight, an attribute that won’t be advertised to other BGP routers, is the first attribute I modified, where the higher weight value a route has, it would be more preferred than another router. Local preference is the second BGP attribute that I modified, it is used to determine which exit path should be preferred within an AS. It could be shared with other routers in the same AS and same as weight, the larger the preferred. The last attribute I configured is the AS Path Prepending attribute, which is a technique used to influence how AS select routes. By adding the AS number multiple times to the AS Path of an advertised route makes the route less preferred than routes with shorter AS Path. The priority of path selection goes by Weight as first, local preference as second, and AS Path as third. The last major configuration I did is IPv6 configuration for all Routing protocols. IPv6 is the newer version of Internet Protocol with countless IP addresses built in compared to IPv4. For this labs configuration it has similar configurations as IPv4, just with longer address formats.

Lab Summary:

In this lab, we configured 6 routers in a line, with the host name R1-R6, then we put each pair into a different routing protocol with both ipv4 and ipv6 addresses configured. Starting R1-2, we configured the route between them as OSPF, for R3-4 we configured the route between them as EIGRP, and for the routes between R5-6 we configured them as IS-IS routes. We then assigned all the routers into their corresponding AS number, for example: R1 has AS number 1 and R2 has AS number 2. Then we established external BGP connections between different routing protocols and redistributed the routes. After that, we change BGP attributes like Local Preference, AS Path, and weight to change the path selection for traffic between routers. Finally, when ipv4’s configurations are done, we duplicated the process again but in ipv6 with a few tweaks in the commands. This lab overall demonstrated how BGP could be used to connect between different routing protocols, and how we could control the traffic routes through changing its corresponding attributes.

Main/Important Commands Used in This Lab:

OSPF and OSPFv3 — R1 and R2

R1(config)#ipv6 unicast-routing

Lets the router forward IPv6 packets instead of treating IPv6 only as local interface traffic.

R1(config)#router ospf 1

R1(config-router)#router-id 1.1.1.1

R1(config-router)#network 192.168.1.0 0.0.0.255 area 0

Starts IPv4 OSPF process 1, gives R1 a unique router ID, and places the matching interfaces in backbone area 0. The wildcard mask 0.0.0.255 matches the /24 network.

R1(config)#router ospfv3 1

R1(config)#router-id 1.1.1.1

R1(config-router)#address-family ipv6 unicast

R1(config-if)#ospfv3 1 ipv6 area 0

Configures OSPFv3 to carry IPv6 unicast routes and enables the protocol on an interface in area 0. Sets up IPv6 OSPF on the interface needed.

R2(config-router)#redistribute bgp 2 subnets

R2(config-router-af)#redistribute bgp 2

Imports BGP AS 2 routes into IPv4 OSPF and IPv6 OSPFv3. The IPv4 subnets option includes subnetted networks.

R2(config)#ipv6 prefix-list ACAD-LINK seq 5 permit 2001:DB8:ACAD::/64

R2(config)#route-map CONNECTED-TO-OSPF permit 10

R2(config-route-map)#match ipv6 address prefix-list ACAD-LINK

R2(config-router-af)#redistribute connected route-map CONNECTED-TO-OSPF

Creates a prefix list for the R2–R3 IPv6 link, matches it with a permit route map, and uses that policy to inject connected routes into OSPFv3. The numbers 5 and 10 are sequence numbers.

EIGRP: R3 and R4

R3(config)#router eigrp 1

R3(config-router)#eigrp router-id 3.3.3.3

R3(config-router)#network 192.168.4.0

Starts IPv4 EIGRP autonomous system 1 on R3, assigns its router ID, and enables EIGRP on the matching R3–R4 transit network.

R3(config-router)#redistribute bgp 3 metric 100000 100 255 1 1500

Imports routes learned from BGP AS 3 into IPv4 EIGRP. The five metric parameters are bandwidth (100000 Kbps), delay (100 tens of microseconds), reliability (255), load (1), and MTU (1500 bytes).

R3(config)#ipv6 router eigrp 1

R3(config-if)#ipv6 eigrp 1

Creates the IPv6 EIGRP process and enables it on an interface. R4 uses the same syntax for its side of the EIGRP link.

R3(config-rtr)#passive-interface GigabitEthernet0/0/0

Advertises the IPv6 prefix of R3’s BGP-facing interface through EIGRP without attempting to establish an EIGRP adjacency with R2.

R3(config-rtr)#redistribute bgp 3 metric 100000 100 255 1 1500

Imports BGP routes into IPv6 EIGRP with an explicitly supplied metric. R4 uses the equivalent commands with BGP AS 4.

IS-IS — R5 and R6

R5(config)#clns routing

R5(config)#router isis clover

R5(config-router)#net 60.0001.0000.0000.0001.00

Enables CLNS routing support, starts the locally named IS-IS process clover, and assigns its NET address. The NET identifies the IS-IS area and R5’s unique system ID.

R5(config-router)#metric-style wide

R5(config-router)#log-adjacency-changes

Enables extended IS-IS metrics and logs neighbor-adjacency changes, helping with both routing and troubleshooting.

R5(config-if)#ip router isis clover

R5(config-if)#ipv6 router isis clover

Enables IPv4 and IPv6 IS-IS reachability on the relevant interfaces. R5 and R6 share the same IS-IS area while using different local process names.

R5(config-router)#redistribute bgp 5

R5(config-router)#address-family ipv6

R5(config-router-af)#redistribute bgp 5

Redistributes routes from BGP AS 5 into IS-IS for IPv4 and, separately, IPv6. This allows R6 to learn destinations beyond its own IS-IS section.

R6(config)#router isis leaf

R6(config-router)#net 60.0001.0000.0000.0002.00

R6 uses local IS-IS process name leaf and a different system ID. Its area portion (60.0001) matches R5, which supports their Level 1 adjacency (required for Level 1 adjacency).

BGP: configuration and path attributes

R4(config)#router bgp 4

R4(config-router)#bgp router-id 4.4.4.4

Starts BGP in AS 4 and sets R4’s BGP router ID. Other BGP routers use the same format with their own AS numbers and IDs.

R4(config-router)#neighbor 192.168.5.2 remote-as 5

R4(config-router)#neighbor 2001:DB8:ACAD:2222::2 remote-as 5

Defines R5 as R4’s eBGP neighbor for both IPv4 and IPv6. The remote-as 5 option specifies the neighboring autonomous system.

R4(config-router)#address-family ipv4

R4(config-router-af)#network 192.168.5.0

R4(config-router-af)#neighbor 192.168.5.2 activate

Selects the IPv4 address family, originates an IPv4 prefix when a matching route exists, and activates the IPv4 neighbor.

R4(config-router)#address-family ipv6

R4(config-router-af)#network 2001::/64

R4(config-router-af)#neighbor 2001:DB8:ACAD:2222::2 activate

Performs the equivalent actions for IPv6. A BGP network command does not create a route; the specified prefix must already exist in the local routing table (if not it won’t propagate).

R4(config-router-af)#redistribute eigrp 1

R2(config-router-af)#redistribute ospf 1

R5(config-router-af)#redistribute isis clover level-2

Shows three ways a border router can import routes into BGP from another routing protocol: EIGRP, OSPF, or Level 2 routes from the named IS-IS process.

R4(config)#route-map R4-V6-IN permit 10

R4(config-route-map)#set local-preference 150

R4(config-route-map)#set weight 200

Builds an inbound policy that assigns Local Preference 150 and Cisco Weight 200 to received routes. Higher values are preferred; Weight is local to R4, while Local Preference is an AS-wide BGP policy attribute.

R4(config)#route-map R4-V6-PREPEND permit 10

R4(config-route-map)#set as-path prepend 4 4 4

Builds an outbound policy that adds three extra copies of AS 4 to the advertised AS_PATH.

R4(config-router-af)#neighbor 2001:DB8:ACAD:2222::2 route-map R4-V6-IN in

R4(config-router-af)#neighbor 2001:DB8:ACAD:2222::2 route-map R4-V6-PREPEND out

Applies the first policy to incoming IPv6 advertisements from R5 and the second to outgoing advertisements toward R5.

R4(config-router-af)#neighbor 2001:DB8:ACAD:2222::2 soft-reconfiguration inbound

Keeps an unmodified copy of routes received from the neighbor so inbound routing policy can be inspected and reapplied during troubleshooting.

Verification and troubleshooting commands

show running-config

show ip route

show ipv6 route

Displays the active configuration and the installed IPv4 and IPv6 routes, use for a comparison between configured protocols and actual reachability.

show ip ospf neighbor

show ospfv3 neighbor

show ip eigrp neighbors

show ipv6 eigrp neighbors

show clns neighbors detail

Checks whether OSPF, EIGRP, and IS-IS neighbors have formed adjacencies. These commands helped separate adjacency failures from missing route advertisements.

show ip bgp summary

show bgp ipv6 unicast summary

show bgp ipv6 unicast

show route-map

Checks BGP neighbor states, the number of received prefixes, individual IPv6 BGP paths, and configured route-map policies.

R4#clear bgp ipv6 unicast 2001:DB8:ACAD:2222::2 soft in

R4#clear bgp ipv6 unicast 2001:DB8:ACAD:2222::2 soft out

A soft inbound refresh reprocesses received routes; a soft outbound refresh resends advertisements using current policy. Both avoid deliberately resetting the established BGP session.

Network Diagram with IPs:

![Lab Figure 3](images/ccnp-bgp-redistribution/image3.png)

Configurations We Used:

R1:

Building configuration...

Current configuration : 3953 bytes

Last configuration change at 15:59:07 UTC Mon Nov 9 2026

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

license udi pid ISR4321/K9 sn FDO21080CTW

no license smart enable

diagnostic bootup level minimal

spanning-tree extend system-id

redundancy

mode none

interface GigabitEthernet0/0/0

ip address 192.168.1.2 255.255.255.0

negotiation auto

ipv6 address 2001::2/64

ipv6 ospf 1 area 0

interface GigabitEthernet0/0/1

ip address 192.168.2.1 255.255.255.0

negotiation auto

ipv6 address 2001:DB8::1/64

ospfv3 1 ipv6 area 0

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

network 192.168.1.0 0.0.0.255 area 0

network 192.168.2.0 0.0.0.255 area 0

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

End

R1 IP Route:

192.168.1.0/24 is variably subnetted, 2 subnets, 2 masks

C        192.168.1.0/24 is directly connected, GigabitEthernet0/0/0

L        192.168.1.2/32 is directly connected, GigabitEthernet0/0/0

192.168.2.0/24 is variably subnetted, 2 subnets, 2 masks

C        192.168.2.0/24 is directly connected, GigabitEthernet0/0/1

L        192.168.2.1/32 is directly connected, GigabitEthernet0/0/1

O E2  192.168.3.0/24 [110/1] via 192.168.2.2, 00:30:40, GigabitEthernet0/0/1

O E2  192.168.4.0/24 [110/1] via 192.168.2.2, 00:30:33, GigabitEthernet0/0/1

O E2  192.168.5.0/24 [110/1] via 192.168.2.2, 00:30:33, GigabitEthernet0/0/1

O E2  192.168.6.0/24 [110/1] via 192.168.2.2, 00:30:33, GigabitEthernet0/0/1

O E2  192.168.7.0/24 [110/1] via 192.168.2.2, 00:30:33, GigabitEthernet0/0/1

R1 IPv6 Route:

C   2001::/64 [0/0]

via GigabitEthernet0/0/0, directly connected

L   2001::2/128 [0/0]

via GigabitEthernet0/0/0, receive

C   2001:DB8::/64 [0/0]

via GigabitEthernet0/0/1, directly connected

L   2001:DB8::1/128 [0/0]

via GigabitEthernet0/0/1, receive

OE2 2001:DB8:ACAD::/64 [110/20]

via FE80::227:90FF:FED4:F31, GigabitEthernet0/0/1

OE2 2001:DB8:ACAD:1111::/64 [110/1]

via FE80::227:90FF:FED4:F31, GigabitEthernet0/0/1

OE2 2001:DB8:ACAD:2222::/64 [110/1]

via FE80::227:90FF:FED4:F31, GigabitEthernet0/0/1

OE2 2001:DB8:ACAD:3333::/64 [110/1]

via FE80::227:90FF:FED4:F31, GigabitEthernet0/0/1

OE2 2001:DB8:ACAD:4444::/64 [110/1]

via FE80::227:90FF:FED4:F31, GigabitEthernet0/0/1

L   FF00::/8 [0/0]

R2:

R2#show run

Building configuration...

Current configuration : 2760 bytes

Last configuration change at 00:31:19 UTC Sat Nov 14 2026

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

ip address 192.168.3.1 255.255.255.0

negotiation auto

ipv6 address 2001:DB8:ACAD::1/64

interface GigabitEthernet0/0/1

ip address 192.168.2.2 255.255.255.0

negotiation auto

ipv6 address 2001:DB8::2/64

ospfv3 1 ipv6 area 0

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

redistribute connected route-map CONNECTED-TO-OSPF

redistribute bgp 2

exit-address-family

router ospf 1

router-id 2.2.2.2

redistribute bgp 2 subnets

network 192.168.2.0 0.0.0.255 area 0

router bgp 2

bgp router-id 2.2.2.2

bgp log-neighbor-changes

neighbor 2001:DB8:ACAD::2 remote-as 3

neighbor 192.168.3.2 remote-as 3

address-family ipv4

network 192.168.1.0

network 192.168.2.0

network 192.168.3.0

redistribute ospf 1

no neighbor 2001:DB8:ACAD::2 activate

neighbor 192.168.3.2 activate

neighbor 192.168.3.2 weight 200

neighbor 192.168.3.2 route-map local_pref in

exit-address-family

address-family ipv6

redistribute ospf 1

network 2001::/64

network 2001:DB8::/64

network 2001:DB8:ACAD::/64

network 2001:DB8:ACAD:1111::/64

network 2001:DB8:ACAD:2222::/64

network 2001:DB8:ACAD:3333::/64

network 2001:DB8:ACAD:4444::/64

neighbor 2001:DB8:ACAD::2 activate

exit-address-family

ip forward-protocol nd

no ip http server

no ip http secure-server

ip tftp source-interface GigabitEthernet0

ipv6 prefix-list ACAD-LINK seq 5 permit 2001:DB8:ACAD::/64

route-map local_pref permit 10

set local-preference 200

route-map CONNECTED-TO-OSPF permit 10

match ipv6 address prefix-list ACAD-LINK

route-map r2as permit 10

set as-path prepend 2 2 2

control-plane

line con 0

stopbits 1

line aux 0

stopbits 1

line vty 0 4

login

End

R2 IP Route:

O     192.168.1.0/24 [110/11] via 192.168.2.1, 00:02:10, GigabitEthernet0/0/1

192.168.2.0/24 is variably subnetted, 2 subnets, 2 masks

C        192.168.2.0/24 is directly connected, GigabitEthernet0/0/1

L        192.168.2.2/32 is directly connected, GigabitEthernet0/0/1

192.168.3.0/24 is variably subnetted, 2 subnets, 2 masks

C        192.168.3.0/24 is directly connected, GigabitEthernet0/0/0

L        192.168.3.1/32 is directly connected, GigabitEthernet0/0/0

B     192.168.4.0/24 [20/0] via 192.168.3.2, 00:32:00

B     192.168.5.0/24 [20/51456] via 192.168.3.2, 00:32:00

B     192.168.6.0/24 [20/51456] via 192.168.3.2, 00:32:00

B     192.168.7.0/24 [20/51456] via 192.168.3.2, 00:32:00

R2 IPv6 Route:

O   2001::/64 [110/11]

via FE80::2C1:B1FF:FE68:AB91, GigabitEthernet0/0/1

C   2001:DB8::/64 [0/0]

via GigabitEthernet0/0/1, directly connected

L   2001:DB8::2/128 [0/0]

via GigabitEthernet0/0/1, receive

C   2001:DB8:ACAD::/64 [0/0]

via GigabitEthernet0/0/0, directly connected

L   2001:DB8:ACAD::1/128 [0/0]

via GigabitEthernet0/0/0, receive

B   2001:DB8:ACAD:1111::/64 [20/0]

via FE80::B6A8:B9FF:FE47:9470, GigabitEthernet0/0/0

B   2001:DB8:ACAD:2222::/64 [20/3072]

via FE80::B6A8:B9FF:FE47:9470, GigabitEthernet0/0/0

B   2001:DB8:ACAD:3333::/64 [20/51456]

via FE80::B6A8:B9FF:FE47:9470, GigabitEthernet0/0/0

B   2001:DB8:ACAD:4444::/64 [20/51456]

via FE80::B6A8:B9FF:FE47:9470, GigabitEthernet0/0/0

L   FF00::/8 [0/0]

R3:

Building configuration...

Current configuration : 2404 bytes

Last configuration change at 18:35:38 UTC Mon Nov 9 2026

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

no aaa new-model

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

ip address 192.168.3.2 255.255.255.0

negotiation auto

ipv6 address 2001:DB8:ACAD::2/64

ipv6 eigrp 1

interface GigabitEthernet0/0/1

ip address 192.168.4.1 255.255.255.0

negotiation auto

ipv6 address 2001:DB8:ACAD:1111::1/64

ipv6 eigrp 1

interface GigabitEthernet0

vrf forwarding Mgmt-intf

no ip address

shutdown

negotiation auto

interface Vlan1

no ip address

shutdown

router eigrp 1

network 192.168.4.0

redistribute bgp 3 metric 100000 100 255 1 1500

eigrp router-id 3.3.3.3

router bgp 3

bgp router-id 3.3.3.3

bgp log-neighbor-changes

neighbor 2001:DB8:ACAD::1 remote-as 2

neighbor 192.168.3.1 remote-as 2

address-family ipv4

network 192.168.3.0

network 192.168.4.0

network 192.168.5.0

network 192.168.6.0

network 192.168.7.0

redistribute eigrp 1

no neighbor 2001:DB8:ACAD::1 activate

neighbor 192.168.3.1 activate

neighbor 192.168.3.1 weight 200

neighbor 192.168.3.1 route-map local_pref in

neighbor 192.168.3.1 route-map r3as out

exit-address-family

address-family ipv6

redistribute eigrp 1

network 2001:DB8:ACAD::/64

network 2001:DB8:ACAD:3333::/64

neighbor 2001:DB8:ACAD::1 activate

exit-address-family

ip forward-protocol nd

no ip http server

no ip http secure-server

ip tftp source-interface GigabitEthernet0

ipv6 router eigrp 1

passive-interface GigabitEthernet0/0/0

eigrp router-id 3.3.3.3

redistribute bgp 3 metric 100000 100 255 1 1500

route-map local_pref permit 10

set local-preference 200

route-map r3as permit 10

set as-path prepend 3 3 3

control-plane

line con 0

stopbits 1

line aux 0

stopbits 1

line vty 0 4

login

end

R3 IP Route:

B     192.168.1.0/24 [20/11] via 192.168.3.1, 00:02:59

B     192.168.2.0/24 [20/0] via 192.168.3.1, 00:32:50

192.168.3.0/24 is variably subnetted, 2 subnets, 2 masks

C        192.168.3.0/24 is directly connected, GigabitEthernet0/0/0

L        192.168.3.2/32 is directly connected, GigabitEthernet0/0/0

192.168.4.0/24 is variably subnetted, 2 subnets, 2 masks

C        192.168.4.0/24 is directly connected, GigabitEthernet0/0/1

L        192.168.4.1/32 is directly connected, GigabitEthernet0/0/1

D EX  192.168.5.0/24

[170/51456] via 192.168.4.2, 00:32:52, GigabitEthernet0/0/1

D EX  192.168.6.0/24

[170/51456] via 192.168.4.2, 00:32:52, GigabitEthernet0/0/1

D EX  192.168.7.0/24

[170/51456] via 192.168.4.2, 00:32:52, GigabitEthernet0/0/1

R3 IPv6 Route:

B   2001::/64 [20/11]

via FE80::227:90FF:FED4:F30, GigabitEthernet0/0/0

B   2001:DB8::/64 [20/0]

via FE80::227:90FF:FED4:F30, GigabitEthernet0/0/0

C   2001:DB8:ACAD::/64 [0/0]

via GigabitEthernet0/0/0, directly connected

L   2001:DB8:ACAD::2/128 [0/0]

via GigabitEthernet0/0/0, receive

C   2001:DB8:ACAD:1111::/64 [0/0]

via GigabitEthernet0/0/1, directly connected

L   2001:DB8:ACAD:1111::1/128 [0/0]

via GigabitEthernet0/0/1, receive

D   2001:DB8:ACAD:2222::/64 [90/3072]

via FE80::267E:12FF:FE55:5721, GigabitEthernet0/0/1

EX  2001:DB8:ACAD:3333::/64 [170/51456]

via FE80::267E:12FF:FE55:5721, GigabitEthernet0/0/1

EX  2001:DB8:ACAD:4444::/64 [170/51456]

via FE80::267E:12FF:FE55:5721, GigabitEthernet0/0/1

L   FF00::/8 [0/0]

R4:

Current configuration : 5218 bytes

Last configuration change at 12:56:42 UTC Mon Nov 9 2026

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

license udi pid ISR4321/K9 sn FDO214811ZM

no license smart enable

diagnostic bootup level minimal

spanning-tree extend system-id

redundancy

mode none

interface GigabitEthernet0/0/0

ip address 192.168.5.1 255.255.255.0

negotiation auto

ipv6 address 2001:DB8:ACAD:2222::1/64

ipv6 eigrp 1

interface GigabitEthernet0/0/1

ip address 192.168.4.2 255.255.255.0

negotiation auto

ipv6 address 2001:DB8:ACAD:1111::2/64

ipv6 eigrp 1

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

router eigrp 1

network 192.168.4.0

redistribute bgp 4 metric 100000 100 255 1 1500

eigrp router-id 4.4.4.4

router bgp 4

bgp router-id 4.4.4.4

bgp log-neighbor-changes

neighbor 2001:DB8:ACAD:2222::2 remote-as 5

neighbor 192.168.5.2 remote-as 5

address-family ipv4

network 192.168.1.0

network 192.168.2.0

network 192.168.3.0

network 192.168.4.0

network 192.168.5.0

redistribute eigrp 1

no neighbor 2001:DB8:ACAD:2222::2 activate

neighbor 192.168.5.2 activate

exit-address-family

address-family ipv6

redistribute eigrp 1

network 2001::/64

network 2001:DB8::/64

network 2001:DB8:ACAD::/64

network 2001:DB8:ACAD:1111::/64

network 2001:DB8:ACAD:2222::/64

neighbor 2001:DB8:ACAD:2222::2 activate

neighbor 2001:DB8:ACAD:2222::2 soft-reconfiguration inbound

neighbor 2001:DB8:ACAD:2222::2 route-map R4-V6-IN in

neighbor 2001:DB8:ACAD:2222::2 route-map R4-V6-PREPEND out

exit-address-family

ip forward-protocol nd

ip http server

ip http authentication local

ip http secure-server

ip tftp source-interface GigabitEthernet0

ipv6 router eigrp 1

passive-interface GigabitEthernet0/0/0

eigrp router-id 4.4.4.4

redistribute bgp 4 metric 100000 100 255 1 1500

route-map R4-V6-IN permit 10

set local-preference 150

set weight 200

route-map bgp-out permit 10

set as-path prepend 4 4 4

route-map R4-V6-PREPEND permit 10

set as-path prepend 4 4 4

route-map BGP-in permit 10

set local-preference 150

set weight 20

control-plane

line con 0

transport input none

stopbits 1

line aux 0

stopbits 1

line vty 0 4

login

End

R4 IP Route:

D EX  192.168.1.0/24

[170/51456] via 192.168.4.1, 00:03:53, GigabitEthernet0/0/1

D EX  192.168.2.0/24

[170/51456] via 192.168.4.1, 00:33:43, GigabitEthernet0/0/1

D EX  192.168.3.0/24

[170/51456] via 192.168.4.1, 00:33:43, GigabitEthernet0/0/1

192.168.4.0/24 is variably subnetted, 2 subnets, 2 masks

C        192.168.4.0/24 is directly connected, GigabitEthernet0/0/1

L        192.168.4.2/32 is directly connected, GigabitEthernet0/0/1

192.168.5.0/24 is variably subnetted, 2 subnets, 2 masks

C        192.168.5.0/24 is directly connected, GigabitEthernet0/0/0

L        192.168.5.1/32 is directly connected, GigabitEthernet0/0/0

B     192.168.6.0/24 [20/0] via 192.168.5.2, 00:34:59

B     192.168.7.0/24 [20/20] via 192.168.5.2, 00:34:59

R4 IPv6 Route:

EX  2001::/64 [170/51456]

via FE80::B6A8:B9FF:FE47:9471, GigabitEthernet0/0/1

EX  2001:DB8::/64 [170/51456]

via FE80::B6A8:B9FF:FE47:9471, GigabitEthernet0/0/1

D   2001:DB8:ACAD::/64 [90/3072]

via FE80::B6A8:B9FF:FE47:9471, GigabitEthernet0/0/1

C   2001:DB8:ACAD:1111::/64 [0/0]

via GigabitEthernet0/0/1, directly connected

L   2001:DB8:ACAD:1111::2/128 [0/0]

via GigabitEthernet0/0/1, receive

C   2001:DB8:ACAD:2222::/64 [0/0]

via GigabitEthernet0/0/0, directly connected

L   2001:DB8:ACAD:2222::1/128 [0/0]

via GigabitEthernet0/0/0, receive

B   2001:DB8:ACAD:3333::/64 [20/0]

via FE80::CE7F:76FF:FE83:16D0, GigabitEthernet0/0/0

B   2001:DB8:ACAD:4444::/64 [20/20]

via FE80::CE7F:76FF:FE83:16D0, GigabitEthernet0/0/0

L   FF00::/8 [0/0]

via Null0, receive

R5:

Building configuration...

Current configuration : 4611 bytes

Last configuration change at 16:12:45 UTC Mon Nov 9 2026

version 16.9

service timestamps debug datetime msec

service timestamps log datetime msec

platform qfp utilization monitor load 80

platform punt-keepalive disable-kernel-core

platform hardware throughput level 100000

hostname R5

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

clns routing

license udi pid ISR4321/K9 sn FLM240607T3

no license smart enable

diagnostic bootup level minimal

spanning-tree extend system-id

redundancy

mode none

interface Loopback0

ip address 192.168.8.1 255.255.255.0

ip router isis clover

interface GigabitEthernet0/0/0

ip address 192.168.5.2 255.255.255.0

negotiation auto

ipv6 address 2001:DB8:ACAD:2222::2/64

ipv6 router isis clover

interface GigabitEthernet0/0/1

ip address 192.168.6.1 255.255.255.0

ip router isis clover

negotiation auto

ipv6 address 2001:DB8:ACAD:3333::1/64

ipv6 router isis clover

interface GigabitEthernet0

vrf forwarding Mgmt-intf

no ip address

shutdown

negotiation auto

router isis clover

net 60.0001.0000.0000.0001.00

metric-style wide

log-adjacency-changes

redistribute bgp 5

address-family ipv6

redistribute bgp 5

exit-address-family

router isis

metric-style narrow

router isis leaf

metric-style wide

router bgp 5

bgp router-id 5.5.5.5

bgp log-neighbor-changes

neighbor 2001:DB8:ACAD:2222::1 remote-as 4

neighbor 192.168.5.1 remote-as 4

address-family ipv4

network 192.168.5.0

network 192.168.6.0

network 192.168.7.0

no neighbor 2001:DB8:ACAD:2222::1 activate

neighbor 192.168.5.1 activate

exit-address-family

address-family ipv6

redistribute isis clover level-2

redistribute isis level-1-2

network 2001:DB8:ACAD:3333::/64

network 2001:DB8:ACAD:4444::/64

neighbor 2001:DB8:ACAD:2222::1 activate

exit-address-family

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

End

R5 IP Route:

B     192.168.1.0/24 [20/51456] via 192.168.5.1, 00:04:32

B     192.168.2.0/24 [20/51456] via 192.168.5.1, 00:33:57

B     192.168.3.0/24 [20/51456] via 192.168.5.1, 00:33:57

B     192.168.4.0/24 [20/0] via 192.168.5.1, 00:34:27

192.168.5.0/24 is variably subnetted, 2 subnets, 2 masks

C        192.168.5.0/24 is directly connected, GigabitEthernet0/0/0

L        192.168.5.2/32 is directly connected, GigabitEthernet0/0/0

192.168.6.0/24 is variably subnetted, 2 subnets, 2 masks

C        192.168.6.0/24 is directly connected, GigabitEthernet0/0/1

L        192.168.6.1/32 is directly connected, GigabitEthernet0/0/1

i L1  192.168.7.0/24 [115/20] via 192.168.6.2, 00:36:00, GigabitEthernet0/0/1

192.168.8.0/24 is variably subnetted, 2 subnets, 2 masks

C        192.168.8.0/24 is directly connected, Loopback0

L        192.168.8.1/32 is directly connected, Loopback0

i L1  192.168.9.0/24 [115/20] via 192.168.6.2, 00:36:00, GigabitEthernet0/0/1

R5 IPv6 Route:

B   2001::/64 [20/51456]

via FE80::267E:12FF:FE55:5720, GigabitEthernet0/0/0

B   2001:DB8::/64 [20/51456]

via FE80::267E:12FF:FE55:5720, GigabitEthernet0/0/0

B   2001:DB8:ACAD::/64 [20/3072]

via FE80::267E:12FF:FE55:5720, GigabitEthernet0/0/0

B   2001:DB8:ACAD:1111::/64 [20/0]

via FE80::267E:12FF:FE55:5720, GigabitEthernet0/0/0

C   2001:DB8:ACAD:2222::/64 [0/0]

via GigabitEthernet0/0/0, directly connected

L   2001:DB8:ACAD:2222::2/128 [0/0]

via GigabitEthernet0/0/0, receive

C   2001:DB8:ACAD:3333::/64 [0/0]

via GigabitEthernet0/0/1, directly connected

L   2001:DB8:ACAD:3333::1/128 [0/0]

via GigabitEthernet0/0/1, receive

I1  2001:DB8:ACAD:4444::/64 [115/20]

via FE80::521C:B0FF:FE42:AF81, GigabitEthernet0/0/1

L   FF00::/8 [0/0]

R6:

Building configuration...

Current configuration : 1918 bytes

Last configuration change at 15:58:35 UTC Mon Nov 9 2026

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

clns routing

multilink bundle-name authenticated

license udi pid ISR4321/K9 sn FDO214913GF

spanning-tree extend system-id

redundancy

mode none

vlan internal allocation policy ascending

vlan 10,20

interface Loopback0

ip address 192.168.9.1 255.255.255.0

ip router isis leaf

interface GigabitEthernet0/0/0

ip address 192.168.7.1 255.255.255.0

ip router isis leaf

negotiation auto

ipv6 address 2001:DB8:ACAD:4444::1/64

ipv6 router isis leaf

interface GigabitEthernet0/0/1

ip address 192.168.6.2 255.255.255.0

ip router isis leaf

negotiation auto

ipv6 address 2001:DB8:ACAD:3333::2/64

ipv6 router isis leaf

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

router isis leaf

net 60.0001.0000.0000.0002.00

metric-style wide

log-adjacency-changes

router isis

router isis clover

metric-style wide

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

i L2  192.168.1.0/24 [115/10] via 192.168.6.1, 00:05:08, GigabitEthernet0/0/1

i L2  192.168.2.0/24 [115/10] via 192.168.6.1, 00:34:34, GigabitEthernet0/0/1

i L2  192.168.3.0/24 [115/10] via 192.168.6.1, 00:34:34, GigabitEthernet0/0/1

i L2  192.168.4.0/24 [115/10] via 192.168.6.1, 00:35:03, GigabitEthernet0/0/1

i L2  192.168.5.0/24 [115/10] via 192.168.6.1, 00:36:26, GigabitEthernet0/0/1

192.168.6.0/24 is variably subnetted, 2 subnets, 2 masks

C        192.168.6.0/24 is directly connected, GigabitEthernet0/0/1

L        192.168.6.2/32 is directly connected, GigabitEthernet0/0/1

192.168.7.0/24 is variably subnetted, 2 subnets, 2 masks

C        192.168.7.0/24 is directly connected, GigabitEthernet0/0/0

L        192.168.7.1/32 is directly connected, GigabitEthernet0/0/0

i L1  192.168.8.0/24 [115/20] via 192.168.6.1, 00:36:36, GigabitEthernet0/0/1

192.168.9.0/24 is variably subnetted, 2 subnets, 2 masks

C        192.168.9.0/24 is directly connected, Loopback0

L        192.168.9.1/32 is directly connected, Loopback0

R6 IPv6 Route:

I2  2001::/64 [115/10]

via FE80::CE7F:76FF:FE83:16D1, GigabitEthernet0/0/1

I2  2001:DB8::/64 [115/10]

via FE80::CE7F:76FF:FE83:16D1, GigabitEthernet0/0/1

I2  2001:DB8:ACAD::/64 [115/10]

via FE80::CE7F:76FF:FE83:16D1, GigabitEthernet0/0/1

I2  2001:DB8:ACAD:1111::/64 [115/10]

via FE80::CE7F:76FF:FE83:16D1, GigabitEthernet0/0/1

I1  2001:DB8:ACAD:2222::/64 [115/20]

via FE80::CE7F:76FF:FE83:16D1, GigabitEthernet0/0/1

C   2001:DB8:ACAD:3333::/64 [0/0]

via GigabitEthernet0/0/1, directly connected

L   2001:DB8:ACAD:3333::2/128 [0/0]

via GigabitEthernet0/0/1, receive

C   2001:DB8:ACAD:4444::/64 [0/0]

via GigabitEthernet0/0/0, directly connected

L   2001:DB8:ACAD:4444::1/128 [0/0]

via GigabitEthernet0/0/0, receive

L   FF00::/8 [0/0]

Show Commands used throughout the lab to prove routes exist:

show ip route

show ip route ospf

show ip route eigrp

show ip route isis

show ip route bgp

show ipv6 route

show ipv6 route ospf

show ipv6 route eigrp

show ipv6 route isis

show ipv6 route bgp

show ip bgp

show ip bgp summary

show ip ospf neighbor

show ipv6 ospf neighbor

show ip eigrp neighbors

show ipv6 eigrp neighbors

show isis neighbors

show isis database

show isis route

show running config

show route-map

Proof of Connectivity Between the Whole Network(pings across the network, neighbors, bgp connection, and attributes):

![Lab Figure 4](images/ccnp-bgp-redistribution/image4.png)

![Lab Figure 5](images/ccnp-bgp-redistribution/image5.png)

![Lab Figure 6](images/ccnp-bgp-redistribution/image6.png)

![Lab Figure 7](images/ccnp-bgp-redistribution/image7.png)

![Lab Figure 8](images/ccnp-bgp-redistribution/image8.png)

![Lab Figure 9](images/ccnp-bgp-redistribution/image9.png)

![Lab Figure 10](images/ccnp-bgp-redistribution/image10.png)

![Lab Figure 11](images/ccnp-bgp-redistribution/image11.png)

![Lab Figure 12](images/ccnp-bgp-redistribution/image12.png)

Problems and Solutions During Lab:

This lab went well throughout OSPF and EIGRP configurations, while problems started to pop out when configuring the IS-IS routing protocol on R6, which we figured out later that it was the ipv6 address not set on the router. The next problem we faced was when BGP routes ar3e added in, none of the connections between different routing protocols were working, and everything was just a hot mess. We then figured out the new command that redistributes routes between different routing protocols, and the situation got slightly fixed. The next problem that showed up is the EIGRP route not showing itself in the routing table, which we later figured out its established but just not shown. After that we face another problem of routes of not shared between the EIGRP connection where we struggled so hard to fix it that we decided to take a quick break, which restarted our mind. Then we searched online and my partner found out it’s the EIGRP configuration that is blocking the route redistribution, so we added commands to the BGP interfaces on R3 and R4 (the ones with EIGRP configurations) into EIGRP [passive, which magically fixed the BGP connection and routes start redistributing. Then I had no idea what to do next about the BGP attributes, So I search online and found that we could change a lot of attributes on BGP. We then decided to change the Local Preference, the AS Path, and the Weight. Struggling to understand how the attribute configurations work, we successfully configure the attributes, and the lab is finished. Even though we faced a lot of problems through the lab and it was exhausting, I gained a lot of experience through troubleshooting, strengthening my understanding of networking.

Conclusion:

This lab helped me develop a better understanding of how BGP works with other routing protocols in a network. I also learned about a new routing protocol, the IS-IS routing protocol that’s like OSPF and EIGRP. We learned that with the redistribution command, routes could be translated and shared between different routing protocols, and that configuring the BGP attributes could manipulate how routers choose their traffic paths, which would be critical for path selection in large area networks. Despite all the mistakes and struggle for troubleshooting during the lab, this lab successfully strengthened my understanding of how routing protocols work, further strengthened my understanding of networking.
